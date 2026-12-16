import { practitionerSessionKey } from '../../queries/accountQueries';
import { ApiError } from '../../services/apiClient';
import { practitionerPortal } from '../../services/practitionerPortal';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

export const usePractitionerActivity = (signedIn: boolean) => {
  const cache = useQueryClient();
  useEffect(() => {
    if (!signedIn) return;
    let lastRenewal = -Infinity;
    const renew = (event: Event) => {
      if (!event.isTrusted || document.hidden || Date.now() - lastRenewal < 30_000) return;
      lastRenewal = Date.now();
      void practitionerPortal.changeSession({ action: 'renew' }).catch(error => {
        if (error instanceof ApiError && error.status === 401) {
          void cache.invalidateQueries({ queryKey: practitionerSessionKey });
        } else {
          lastRenewal = -Infinity;
        }
      });
    };
    const activity = ['pointerdown', 'keydown', 'scroll'];
    for (const type of activity)
      window.addEventListener(type, renew, { capture: true, passive: true });
    return () => {
      for (const type of activity) window.removeEventListener(type, renew, true);
    };
  }, [cache, signedIn]);
};
