import { useSessionQuery } from '../queries/accountQueries';
import { createContext, type ReactNode, use } from 'react';
import type { Role } from '../services/accountService/interfaces';

const AccountContext = createContext<{ role: null | Role | undefined }>({ role: undefined });

export const AccountProvider = ({ children }: { children: ReactNode }) => {
  const session = useSessionQuery();
  const role = session.isPending ? undefined : (session.data?.role ?? null);
  return <AccountContext value={{ role }}>{children}</AccountContext>;
};

export const useAccount = () => use(AccountContext);
