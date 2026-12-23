import { PortalHelpContext } from './PortalHelpContext';
import { useState } from 'react';
import type { ReactNode } from 'react';

export const PortalHelpProvider = ({ children }: { children: ReactNode }) => {
  const [topic, setTopic] = useState<string | null>(null);
  return <PortalHelpContext value={{ setTopic, topic }}>{children}</PortalHelpContext>;
};
