import { SiteLayout } from '../components/layout/SiteLayout';
import { SignIn } from '../components/SignIn';
import { AccountPage } from '../pages/AccountPage';
import AdminReportsPreview from '../pages/AdminReportsPreview';
import { AppointmentHelp } from '../pages/AppointmentHelp';
import BookingDemo from '../pages/BookingDemo';
import { ClientPortal } from '../pages/ClientPortal';
import { DetailPage } from '../pages/DetailPages';
import { Home } from '../pages/Home';
import { PractitionerAccess } from '../pages/PractitionerAccess';
import { StaffPortal } from '../pages/StaffPortal';
import { createClientSpaceRoute } from './clientSpaceRoutes';
import { routePaths } from './routePaths';
import routes from './site-routes.json';
import { createRootRoute, createRoute, createRouter, redirect } from '@tanstack/react-router';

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

const clientSpaceRoute = createClientSpaceRoute(rootRoute);
const clientLegacyRoutes = [
  createRoute({
    beforeLoad: () => {
      throw redirect({ replace: true, to: routePaths.clientAppointments });
    },
    getParentRoute: () => rootRoute,
    path: routePaths.myAppointments,
  }),
  createRoute({
    beforeLoad: () => {
      throw redirect({ replace: true, to: routePaths.clientOverview });
    },
    getParentRoute: () => rootRoute,
    path: routePaths.portalPreview,
  }),
];

const pageRoutes = (Object.keys(routes) as Array<keyof typeof routes>)
  .filter(
    path =>
      path !== routePaths.home &&
      path !== routePaths.clientPortal &&
      path !== routePaths.clientSpace &&
      path !== routePaths.myAppointments &&
      path !== routePaths.portalPreview &&
      !path.startsWith(`${routePaths.clientSpace}/`),
  )
  .map(path =>
    createRoute({
      component:
        path === routePaths.signIn
          ? SignIn
          : path === routePaths.appointmentHelp
            ? AppointmentHelp
            : path === routePaths.staff
              ? () => (
                  <AccountPage required="admin">
                    <StaffPortal />
                  </AccountPage>
                )
              : path === routePaths.practitioner
                ? () => (
                    <AccountPage required="practitioner">
                      <PractitionerAccess />
                    </AccountPage>
                  )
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
    clientSpaceRoute,
    ...clientLegacyRoutes,
    ...pageRoutes,
    ...previewRoutes,
  ]),
});
