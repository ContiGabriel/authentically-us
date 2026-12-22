import { brand } from '../../theme/tokens';
import { HelpContent, type HelpContentProps } from './HelpCenter';
import { usePortalHelp } from './PortalHelpContext';
import Close from '@mui/icons-material/Close';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import OpenInFull from '@mui/icons-material/OpenInFull';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link, useLocation } from '@tanstack/react-router';

export const ContextualHelpPanel = ({
  destinations,
  docked,
  path,
  role,
}: HelpContentProps & { docked: boolean }) => {
  const { setTopic, topic } = usePortalHelp();
  const pathname = useLocation({ select: location => location.pathname });
  if (topic === null) return null;

  const close = () => {
    setTopic(null);
    requestAnimationFrame(() =>
      document.getElementById('portal-help-trigger')?.focus({ preventScroll: true }),
    );
  };
  const panel = (
    <Box
      aria-labelledby="portal-help-title"
      component="aside"
      id="portal-help-panel"
      onKeyDown={event => {
        if (docked && event.key === 'Escape') {
          event.stopPropagation();
          close();
        }
      }}
      sx={{
        bgcolor: brand.aboutSurface,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        minWidth: 0,
        ...(docked && {
          borderInlineStart: `1px solid ${brand.border}`,
          borderRadius: '0 1.35rem 1.35rem 0',
          gridArea: 'help',
        }),
      }}
    >
      <Stack spacing={1} sx={{ borderBottom: `1px solid ${brand.border}`, flexShrink: 0, p: 2 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <HelpOutlined sx={{ color: brand.teal }} />
          <Typography
            component="h2"
            id="portal-help-title"
            sx={{ '&&': { fontSize: '1.2rem' }, color: brand.teal, flex: 1, fontWeight: 750 }}
          >
            Help
          </Typography>
          <IconButton aria-label="Close help panel" onClick={close} size="small">
            <Close />
          </IconButton>
        </Stack>
        <Button
          component={Link}
          hash={topic}
          onClick={() => setTopic(null)}
          startIcon={<OpenInFull fontSize="small" />}
          sx={{ alignSelf: 'start', textTransform: 'none' }}
          to={path}
        >
          Open full help centre
        </Button>
      </Stack>
      <Box
        data-help-scroll
        role="region"
        aria-label="Help guide content"
        tabIndex={0}
        sx={{
          '&:focus-visible': { outlineOffset: -3 },
          flex: '1 1 0',
          minHeight: 0,
          overflowY: 'auto',
          overscrollBehaviorY: 'contain',
          p: 1.5,
          position: 'relative',
          scrollbarWidth: 'thin',
        }}
      >
        <HelpContent
          compact
          destinations={Object.fromEntries(
            Object.entries(destinations).filter(([, destination]) => destination !== pathname),
          )}
          onNavigate={docked ? undefined : () => setTopic(null)}
          onSelect={setTopic}
          path={path}
          role={role}
          topic={topic}
        />
      </Box>
    </Box>
  );
  if (docked) return panel;
  return (
    <Drawer
      anchor="right"
      open
      onClose={close}
      slotProps={{
        paper: {
          'aria-labelledby': 'portal-help-title',
          'aria-modal': true,
          role: 'dialog',
          sx: { maxWidth: '100vw', overflow: 'hidden', width: 'min(100%, 27rem)' },
        },
      }}
    >
      {panel}
    </Drawer>
  );
};
