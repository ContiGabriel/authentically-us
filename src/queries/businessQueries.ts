import { request } from '../services/apiClient';
import { defaultBusinessDetails, type BusinessDetails } from '../services/businessDetails';
import { useQuery } from '@tanstack/react-query';

export type BusinessSettingsResponse = {
  contactNotifications?: boolean;
  details: BusinessDetails;
  revision: string;
};
export const businessDetailsKey = ['business-details'] as const;

export const useBusinessDetails = () => {
  const query = useQuery({
    queryFn: ({ signal }) => request<BusinessSettingsResponse>('/api/business-details', { signal }),
    queryKey: businessDetailsKey,
    refetchInterval: 60_000,
    retry: false,
    staleTime: 30_000,
  });
  return query.data?.details ?? defaultBusinessDetails;
};
