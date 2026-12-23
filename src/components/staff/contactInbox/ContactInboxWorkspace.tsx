import { PortalSplitWorkspace } from '../../layout/PortalSplitWorkspace';
import { ContactMessageDetail } from './ContactMessageDetail';
import { ContactMessageList } from './ContactMessageList';
import { useEffect, useRef, useState } from 'react';
import type {
  ContactMessage,
  HandledContactMessage,
} from '../../../services/staffService/interfaces';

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
    <PortalSplitWorkspace
      listRef={listRef}
      reading={Boolean(explicitlySelected)}
      list={
        <ContactMessageList
          date={date}
          messages={messages}
          onSelect={setSelectedId}
          selectedId={selected.id}
        />
      }
      details={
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
      }
    />
  );
};
