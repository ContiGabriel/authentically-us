import accountService from '../services/accountService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const sessionKey = ['session'] as const;
export const practitionerSessionKey = ['practitioner', 'session'] as const;

export const useSessionQuery = () =>
  useQuery({
    queryFn: ({ signal }) => accountService.getSession(signal),
    queryKey: sessionKey,
    refetchInterval: 60_000,
    refetchIntervalInBackground: true,
    retry: false,
  });

export const useChangeSessionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: accountService.changeSession,
    onSuccess: async session => {
      await Promise.all([
        client.cancelQueries({ queryKey: sessionKey }),
        client.cancelQueries({ queryKey: ['private'] }),
        client.cancelQueries({ queryKey: ['practitioner-private'] }),
        client.cancelQueries({ queryKey: practitionerSessionKey }),
      ]);
      client.removeQueries({ queryKey: ['private'] });
      client.removeQueries({ queryKey: ['practitioner-private'] });
      client.setQueryData(practitionerSessionKey, { account: null });
      client.setQueryData(sessionKey, session);
      await client.invalidateQueries({ queryKey: practitionerSessionKey });
    },
  });
};
