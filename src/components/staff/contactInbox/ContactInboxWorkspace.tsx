import { portalWorkspaceMedia } from '../../../theme/pageFlowStyles';
import { brand } from '../../../theme/tokens';
import { ContactMessageDetail } from './ContactMessageDetail';
import { ContactMessageList } from './ContactMessageList';
import Box from '@mui/material/Box';
import { useEffect, useRef, useState } from 'react';
import type {
  ContactMessage,
  HandledContactMessage,
} from '../../../services/staffService/interfaces';

const wideInbox = '@container (min-width: 630px)';

export const ContactInboxWorkspace = ({
  busy,
  date,
  markHandled,
  messages,
}: {
  busy: boolean;
  date: Intl.DateTimeFormat;
  markHandled: (id: string) => void;
  messages: readonly (ContactMessage | HandledContactMessage)[];
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const explicitlySelected = messages.find(message => message.id === selectedId);
  const selected = explicitlySelected ?? messages[0];
  const readingId = explicitlySelected?.id;

  useEffect(() => {
    if (readingId) headingRef.current?.focus();
    else if (selectedId) listRef.current?.focus();
  }, [readingId, selectedId]);

  if (!selected) return null;
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        minWidth: 0,
        [portalWorkspaceMedia]: {
          flex: '1 1 0',
          gridTemplateRows: 'minmax(0, 1fr)',
          height: 'auto',
          minHeight: 0,
        },
        [wideInbox]: {
          gridTemplateColumns: 'minmax(13rem, .85fr) minmax(0, 1.45fr)',
          height: 'clamp(24rem, 57dvh, 39rem)',
        },
      }}
    >
      <Box
        ref={listRef}
        tabIndex={-1}
        sx={{
          display: explicitlySelected ? 'none' : 'block',
          minWidth: 0,
          [portalWorkspaceMedia]: {
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehaviorY: 'contain',
            scrollbarWidth: 'thin',
          },
          [wideInbox]: {
            borderRight: `1px solid ${brand.border}`,
            display: 'block',
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehaviorY: 'contain',
            scrollbarWidth: 'thin',
          },
        }}
      >
        <ContactMessageList
          date={date}
          messages={messages}
          onSelect={setSelectedId}
          selectedId={selected.id}
        />
      </Box>
      <Box
        sx={{
          display: explicitlySelected ? 'flex' : 'none',
          minWidth: 0,
          [portalWorkspaceMedia]: { minHeight: 0 },
          [wideInbox]: { display: 'flex', minHeight: 0 },
        }}
      >
        <ContactMessageDetail
          key={selected.id}
          busy={busy}
          date={date}
          headingRef={headingRef}
          markHandled={markHandled}
          message={selected}
          onBack={() => {
            setSelectedId(null);
            requestAnimationFrame(() => listRef.current?.focus());
          }}
        />
      </Box>
    </Box>
  );
};
