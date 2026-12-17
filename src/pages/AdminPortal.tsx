import { useSessionQuery } from '../queries/accountQueries';
import { routePaths } from '../routes/routePaths';
import { StaffPortal } from './StaffPortal';
import { Navigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const AdminPortal = ({ placement = false }: { placement?: boolean }) => {
  const { t } = useTranslation();
  const session = useSessionQuery();
  if (session.isPending) return <p role="status">{t('account.checkingYourSession')}</p>;
  if (session.data?.role !== 'admin') return <Navigate replace to={routePaths.signIn} />;
  return <StaffPortal placement={placement} />;
};
