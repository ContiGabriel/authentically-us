import { AccountPage } from '../pages/AccountPage';
import ClientSpace, {
  ClientAppointments,
  ClientForms,
  ClientInvoices,
  ClientOverview,
  ClientProfile,
  ClientWaitlist,
} from '../pages/ClientSpace';
import { routePaths } from './routePaths';
import { createRoute, redirect, type AnyRootRoute } from '@tanstack/react-router';

export const createClientSpaceRoute = (rootRoute: AnyRootRoute) => {
  const clientSpace = createRoute({
    component: () => (
      <AccountPage required="patient">
        <ClientSpace />
      </AccountPage>
    ),
    getParentRoute: () => rootRoute,
    path: routePaths.clientSpace,
  });
  const getParentRoute = () => clientSpace;

  return clientSpace.addChildren([
    createRoute({
      beforeLoad: () => {
        throw redirect({ replace: true, to: routePaths.clientOverview });
      },
      getParentRoute,
      path: '/',
    }),
    createRoute({ component: ClientOverview, getParentRoute, path: 'overview' }),
    createRoute({ component: ClientAppointments, getParentRoute, path: 'appointments' }),
    createRoute({ component: ClientForms, getParentRoute, path: 'forms' }),
    createRoute({ component: ClientInvoices, getParentRoute, path: 'invoices' }),
    createRoute({ component: ClientProfile, getParentRoute, path: 'profile' }),
    createRoute({ component: ClientWaitlist, getParentRoute, path: 'waitlist' }),
  ]);
};
