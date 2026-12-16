import { SiteLayout } from '../components/layout/SiteLayout';
import { AdminPortal, SignIn } from '../components/SignIn';
import AdminReportsPreview from '../pages/AdminReportsPreview';
import BookingDemo from '../pages/BookingDemo';
import { ClientPortal } from '../pages/ClientPortal';
import { DetailPage } from '../pages/DetailPages';
import { Home } from '../pages/Home';
import { PractitionerPortal } from '../pages/PractitionerPortal';
import { routePaths } from './routePaths';
import routes from './site-routes.json';
import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';

const rootRoute = createRootRoute({
  component: SiteLayout,
  notFoundComponent: () => <DetailPage path={routePaths.notFound} />,
});
const indexRoute = createRoute({
  component: Home,
  getParentRoute: () => rootRoute,
  path: routePaths.home,
});

const clientPortalRoute = createRoute({
  component: ClientPortal,
  getParentRoute: () => rootRoute,
  path: routePaths.clientPortal,
  validateSearch: (search: Record<string, unknown>): { view?: string } =>
    typeof search.view === 'string' ? { view: search.view } : {},
});

const practitionerViews = {
  [routePaths.practitioner]: PractitionerPortal,
  [routePaths.practitionerHours]: () => <PractitionerPortal view="placement" />,
  [routePaths.practitionerPlacementReview]: () => <PractitionerPortal view="review" />,
  [routePaths.practitionerSupervision]: () => <PractitionerPortal view="supervision" />,
  [routePaths.practitionerWorkHours]: () => <PractitionerPortal view="work" />,
};

const pageRoutes = (Object.keys(routes) as Array<keyof typeof routes>)
  .filter(path => path !== routePaths.home && path !== routePaths.clientPortal)
  .map(path =>
    createRoute({
      component:
        path === routePaths.signIn
          ? SignIn
          : path === routePaths.admin
            ? AdminPortal
            : path === routePaths.adminPlacementHours
              ? () => <AdminPortal placement />
              : Object.hasOwn(practitionerViews, path)
                ? practitionerViews[path as keyof typeof practitionerViews]
                : () => <DetailPage path={path} />,
      getParentRoute: () => rootRoute,
      path,
    }),
  );

const previewRoutes = import.meta.env.DEV
  ? [
      createRoute({
        component: BookingDemo,
        getParentRoute: () => rootRoute,
        path: routePaths.bookingPreview,
      }),
      createRoute({
        component: AdminReportsPreview,
        getParentRoute: () => rootRoute,
        path: routePaths.adminPreview,
      }),
    ]
  : [];

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    clientPortalRoute,
    ...pageRoutes,
    ...previewRoutes,
  ]),
});
