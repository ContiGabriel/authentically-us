import { SiteLayout } from '../components/layout/SiteLayout';
import { Home } from '../pages/Home';
import { routePaths } from './routePaths';
import routes from './site-routes.json';
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
} from '@tanstack/react-router';

const AdminPortal = lazyRouteComponent(() => import('../pages/AdminPortal'), 'AdminPortal');
const SignIn = lazyRouteComponent(() => import('../components/SignIn'), 'SignIn');
const detailPage = (path: string) =>
  lazyRouteComponent(async () => {
    const { DetailPage } = await import('../pages/DetailPages');
    return { default: () => <DetailPage path={path} /> };
  });
const practitionerPage = (
  view?: React.ComponentProps<
    typeof import('../pages/PractitionerPortal').PractitionerPortal
  >['view'],
) =>
  lazyRouteComponent(async () => {
    const { PractitionerPortal } = await import('../pages/PractitionerPortal');
    return { default: () => <PractitionerPortal view={view} /> };
  });

const rootRoute = createRootRoute({
  component: SiteLayout,
  notFoundComponent: detailPage(routePaths.notFound),
});
const indexRoute = createRoute({
  component: Home,
  getParentRoute: () => rootRoute,
  path: routePaths.home,
});

const discoveryCallRoute = createRoute({
  component: lazyRouteComponent(() => import('../pages/DiscoveryCall'), 'DiscoveryCall'),
  getParentRoute: () => rootRoute,
  path: routePaths.discoveryCall,
});
const bookingConfirmationRoute = createRoute({
  component: lazyRouteComponent(
    () => import('../pages/BookingConfirmation'),
    'BookingConfirmation',
  ),
  getParentRoute: () => rootRoute,
  path: routePaths.bookingConfirmation,
});
const legacyBookingRoute = createRoute({
  beforeLoad: () => {
    throw redirect({ replace: true, to: routePaths.discoveryCall });
  },
  getParentRoute: () => rootRoute,
  path: routePaths.legacyClientPortal,
});

const legacyPractitionerSettingsRoute = createRoute({
  beforeLoad: () => {
    throw redirect({ replace: true, to: routePaths.practitionerBusinessSettings });
  },
  getParentRoute: () => rootRoute,
  path: routePaths.legacyPractitionerSettings,
});

const practitionerViews = {
  [routePaths.practitioner]: practitionerPage(),
  [routePaths.practitionerBusinessSettings]: practitionerPage('business'),
  [routePaths.practitionerClinikoSettings]: practitionerPage('cliniko'),
  [routePaths.practitionerDataRetention]: practitionerPage('retention'),
  [routePaths.practitionerDiscoveryCalls]: practitionerPage('discovery'),
  [routePaths.practitionerHelp]: practitionerPage('help'),
  [routePaths.practitionerHours]: practitionerPage('placement'),
  [routePaths.practitionerInbox]: practitionerPage('inbox'),
  [routePaths.practitionerManagement]: practitionerPage('management'),
  [routePaths.practitionerPlacementReview]: practitionerPage('review'),
  [routePaths.practitionerSupervision]: practitionerPage('supervision'),
  [routePaths.practitionerWorkHours]: practitionerPage('work'),
};
const isAdminRoute = (path: string) =>
  path === routePaths.admin || path.startsWith(routePaths.admin + '/');

const pageRoutes = (Object.keys(routes) as Array<keyof typeof routes>)
  .filter(
    path =>
      path !== routePaths.home &&
      path !== routePaths.discoveryCall &&
      path !== routePaths.bookingConfirmation &&
      path !== routePaths.legacyClientPortal &&
      path !== routePaths.legacyPractitionerSettings,
  )
  .map(path =>
    createRoute({
      component:
        path === routePaths.signIn
          ? SignIn
          : isAdminRoute(path)
            ? AdminPortal
            : Object.hasOwn(practitionerViews, path)
              ? practitionerViews[path as keyof typeof practitionerViews]
              : detailPage(path),
      getParentRoute: () => rootRoute,
      path,
    }),
  );

const previewRoutes = import.meta.env.DEV
  ? [
      createRoute({
        component: lazyRouteComponent(() => import('../pages/BookingDemo')),
        getParentRoute: () => rootRoute,
        path: routePaths.bookingPreview,
      }),
      createRoute({
        component: lazyRouteComponent(() => import('../pages/AdminReportsPreview')),
        getParentRoute: () => rootRoute,
        path: routePaths.adminPreview,
      }),
    ]
  : [];

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    discoveryCallRoute,
    bookingConfirmationRoute,
    legacyBookingRoute,
    legacyPractitionerSettingsRoute,
    ...pageRoutes,
    ...previewRoutes,
  ]),
});
