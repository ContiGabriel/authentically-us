import { Action } from '../components/Action';
import { accountLabels, accountPages } from '../components/SignIn';
import { useAccount } from '../contexts/AccountProvider';
import { routePaths } from '../routes/routePaths';
import { accountCardSx, accountPageSx } from '../theme/accountStyles';
import Box from '@mui/material/Box';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Role } from '../services/accountService/interfaces';

type AccountPageProps = { children: ReactNode; required: Role };

export const AccountPage = ({ children, required }: AccountPageProps) => {
  const { t } = useTranslation();

  const { role } = useAccount();
  if (role === required) return children;
  return (
    <Box
      component="section"
      sx={{ ...accountPageSx, display: 'grid', justifyItems: 'center', mx: 'auto', width: '100%' }}
    >
      <Box sx={{ ...accountCardSx, width: 'min(100%, 29rem)' }}>
        <h1>{t(accountLabels[required])}</h1>
        {role === undefined ? (
          <p role="status">{t('account.checkingYourSession')}</p>
        ) : role ? (
          <Action href={accountPages[role]}>{t(accountLabels[role])}</Action>
        ) : (
          <Action href={routePaths.signIn}>{t('account.signIn')}</Action>
        )}
      </Box>
    </Box>
  );
};
