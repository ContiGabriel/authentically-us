import { helpDockMedia, usePortalHelp } from './PortalHelpContext';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import Button from '@mui/material/Button';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect } from 'react';

export const HelpPageButton = ({ topic }: { topic: string }) => {
  const { setTopic, topic: activeTopic } = usePortalHelp();
  const docked = useMediaQuery(helpDockMedia);
  // Follow portal navigation without interrupting searches or related guides on this page.
  useEffect(() => {
    setTopic(current => (current === null ? null : topic));
  }, [setTopic, topic]);
  return (
    <Button
      aria-controls={activeTopic !== null ? 'portal-help-panel' : undefined}
      aria-expanded={activeTopic !== null}
      aria-haspopup={docked ? undefined : 'dialog'}
      id="portal-help-trigger"
      onClick={() => setTopic(topic)}
      startIcon={<HelpOutlined />}
      sx={{ alignSelf: { sm: 'center', xs: 'stretch' }, flexShrink: 0, textTransform: 'none' }}
      variant="outlined"
    >
      Help with this page
    </Button>
  );
};
