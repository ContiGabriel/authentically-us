import { PortalHelpContext } from './PortalHelpContext';
import { useState } from 'react';
import type { ReactNode } from 'react';

export const PortalHelpProvider = ({
  children,
  scope,
}: {
  children: ReactNode;
  scope?: string;
}) => {
  const [topic, setTopic] = useState<string | null>(null);
  const [previousScope, setPreviousScope] = useState(scope);
  // Keep the provider mounted during route transitions, while clearing help across portal scopes.
  if (scope !== previousScope) {
    setPreviousScope(scope);
    setTopic(null);
  }
  return <PortalHelpContext value={{ setTopic, topic }}>{children}</PortalHelpContext>;
};
