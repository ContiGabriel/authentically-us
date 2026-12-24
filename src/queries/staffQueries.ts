import { ApiError } from '../services/apiClient';
import staffService from '../services/staffService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const staffInboxQueryKey = ['private', 'staff', 'dashboard'] as const;

export const useStaffClinikoQuery = (enabled: boolean) =>
  useQuery({
    enabled,
    queryFn: ({ signal }) => staffService.getCliniko(signal),
    queryKey: [...staffInboxQueryKey, 'cliniko'],
    retry: false,
    staleTime: 5 * 60_000,
  });

export const useStaffDashboardQuery = () =>
  useQuery({
    queryFn: ({ signal }) => staffService.getDashboard(signal),
    queryKey: staffInboxQueryKey,
    refetchInterval: 60_000,
    retry: false,
  });

export const useContactReplies = (id: string) =>
  useQuery({
    gcTime: 0,
    queryFn: ({ signal }) => staffService.getContactReplies(id, signal),
    queryKey: [...staffInboxQueryKey, 'replies', id],
    refetchInterval: 60_000,
    retry: false,
  });

export const useHandledContactMessages = (page: number, enabled: boolean) =>
  useQuery({
    enabled,
    gcTime: 0,
    queryFn: ({ signal }) => staffService.getHandledMessages(page, signal),
    queryKey: [...staffInboxQueryKey, 'handled', page],
    refetchInterval: 60_000,
    retry: false,
  });

export const useInboxTaskCount = (enabled: boolean) =>
  useQuery({
    enabled,
    queryFn: ({ signal }) => staffService.getAttention(signal),
    queryKey: [...staffInboxQueryKey, 'attention'],
    refetchInterval: 60_000,
    retry: false,
  });

export const useStaffActionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: staffService.send,
    onError: error => {
      if (error instanceof ApiError && error.status === 409)
        return client.invalidateQueries({ queryKey: staffInboxQueryKey });
    },
    onSuccess: () => client.invalidateQueries({ queryKey: staffInboxQueryKey }),
  });
};
