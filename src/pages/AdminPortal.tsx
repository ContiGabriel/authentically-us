import { useSessionQuery } from '../queries/accountQueries';
import { routePaths } from '../routes/routePaths';
import { StaffPortal } from './StaffPortal';
import { Navigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const AdminPortal = ({ placement = false }: { placement?: boolean }) => {
  const { t } = useTranslation();
  const session = useSessionQuery();
  usePractitionerActivity(session.data?.role === 'practitioner' && Boolean(session.data.isAdmin));
  if (session.isPending) return <p role="status">{t('account.checkingYourSession')}</p>;
  if (session.data?.role !== 'admin' && !session.data?.isAdmin)
    return (
      <Navigate replace to={session.data?.role ? routePaths.practitioner : routePaths.signIn} />
    );
  return <StaffPortal placement={placement} />;
};
import { usePractitionerActivity } from '../components/practitioner/usePractitionerActivity';
