import { discoveryCalls } from '../services/discoveryCalls';
import { useQuery } from '@tanstack/react-query';

export const useDiscoveryAttention = (accountId?: string) =>
  useQuery({
    enabled: Boolean(accountId),
    queryFn: ({ signal }) => discoveryCalls.attention(signal),
    queryKey: ['practitioner-private', accountId, 'discovery-attention'],
    refetchInterval: 60_000,
    retry: false,
    staleTime: 30_000,
  });
