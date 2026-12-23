import { practitionerSessionKey } from '../../queries/accountQueries';
import { useBookingConfigQuery } from '../../queries/bookingQueries';
import { useDiscoveryAttention } from '../../queries/discoveryCallQueries';
import { usePlacementTasks } from '../../queries/placementTaskQueries';
import { useInboxTaskCount } from '../../queries/staffQueries';
import { useWorkAttention } from '../../queries/workHoursQueries';
import { practitionerPortal } from '../../services/practitionerPortal';
import { useSupervisionRecords } from '../practitioner/useSupervisionRecords';
import { useQuery } from '@tanstack/react-query';
import type { Role } from '../../services/accountService/interfaces';

export const useAccountAttention = (role?: Role | null) => {
  const enabled = role === 'admin' || role === 'practitioner';
  const practitioner = useQuery({
    enabled: role === 'practitioner',
    queryFn: practitionerPortal.session,
    queryKey: practitionerSessionKey,
    retry: false,
  });
  const account = practitioner.data?.account;
  const inbox = useInboxTaskCount(enabled);
  const config = useBookingConfigQuery();
  const discovery = useDiscoveryAttention(
    role === 'practitioner' && account?.role === 'practitioner' && config.data?.configured
      ? account.id
      : undefined,
  );
  const placement = usePlacementTasks(enabled && Boolean(config.data?.configured));
  const work = useWorkAttention(
    role === 'practitioner' && account?.role === 'practitioner' ? account.id : undefined,
  );
  const supervision = useSupervisionRecords(
    role === 'practitioner' && account?.role === 'practitioner' ? account.id : undefined,
  );
  if (!enabled) return 0;
  const supervisionCount = supervision.schedule.isError
    ? 0
    : (supervision.schedule.data?.rows.filter(supervision.needsAttention).length ?? 0);
  return (
    (inbox.isError ? 0 : (inbox.data?.pendingCount ?? 0)) +
    (!config.data?.configured || placement.isError ? 0 : (placement.data?.studentCount ?? 0)) +
    (discovery.isError ? 0 : (discovery.data?.count ?? 0)) +
    (work.isError ? 0 : (work.data?.count ?? 0)) +
    supervisionCount
  );
};
