import { PortalSplitWorkspace } from '../../layout/PortalSplitWorkspace';
import { DiscoveryCallCard } from '../DiscoveryCallCard';
import { DiscoveryCallList } from './DiscoveryCallList';
import { useEffect, useRef, useState } from 'react';
import type { DiscoveryCall } from '../../../services/discoveryCalls';

export const DiscoveryCallWorkspace = ({
  accountId,
  busy,
  calls,
  onAssign,
  onClaim,
  onDetails,
  onUnassign,
}: {
  accountId: string;
  busy: boolean;
  calls: readonly DiscoveryCall[];
  onAssign: (row: DiscoveryCall) => void;
  onClaim: (row: DiscoveryCall) => void;
  onDetails: (row: DiscoveryCall) => void;
  onUnassign: (row: DiscoveryCall) => void;
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const explicitlySelected = calls.find(row => row.id === selectedId);
  const selected = explicitlySelected ?? calls[0];
  const readingId = explicitlySelected?.id;

  useEffect(() => {
    if (readingId) headingRef.current?.focus();
    else if (selectedId) listRef.current?.focus();
  }, [readingId, selectedId]);

  if (!selected) return null;
  return (
    <PortalSplitWorkspace
      listRef={listRef}
      reading={Boolean(explicitlySelected)}
      list={
        <DiscoveryCallList
          accountId={accountId}
          calls={calls}
          onSelect={setSelectedId}
          selectedId={selected.id}
        />
      }
      details={
        <DiscoveryCallCard
          key={selected.id}
          accountId={accountId}
          busy={busy}
          headingRef={headingRef}
          row={selected}
          onAssign={() => onAssign(selected)}
          onBack={() => {
            setSelectedId(null);
            requestAnimationFrame(() => listRef.current?.focus());
          }}
          onClaim={() => onClaim(selected)}
          onDetails={() => onDetails(selected)}
          onUnassign={() => onUnassign(selected)}
        />
      }
    />
  );
};
