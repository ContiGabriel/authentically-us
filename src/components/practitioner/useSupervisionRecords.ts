import { practitionerPortal, type SupervisionAppointment } from '../../services/practitionerPortal';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

const ukSlotTime = new Intl.DateTimeFormat('sv-SE', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});
const currentUkSlot = () => ukSlotTime.format(new Date()).replace(' ', 'T');

export const useSupervisionRecords = (accountId?: string) => {
  const [now, setNow] = useState(currentUkSlot);
  useEffect(() => {
    if (!accountId) return;
    const timer = window.setInterval(() => setNow(currentUkSlot()), 30_000);
    return () => window.clearInterval(timer);
  }, [accountId]);
  const queryKey = ['practitioner-private', accountId, 'supervision'];
  const schedule = useQuery({
    enabled: Boolean(accountId),
    queryFn: practitionerPortal.supervision,
    queryKey,
    retry: false,
  });
  const needsAttention = (row: SupervisionAppointment) => !row.attendedAt && row.starts < now;
  return { needsAttention, now, queryKey, schedule };
};
