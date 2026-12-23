import { brand } from '../../theme/tokens';
import { invitationIssues, signInIssues } from './accountTroubleshooting';
import { HelpIssueList } from './HelpIssueList';
import Close from '@mui/icons-material/Close';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useRef } from 'react';

const issues = [...signInIssues, invitationIssues[0]];
export const signInHelpCount = issues.length;

export const SignInHelpPanel = ({ docked, onClose }: { docked: boolean; onClose: () => void }) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (docked) headingRef.current?.focus({ preventScroll: true });
  }, [docked]);

  const panel = (
    <Paper
      aria-labelledby="sign-in-help-title"
      component="aside"
      elevation={0}
      id="sign-in-help-panel"
      onKeyDown={event => {
        if (docked && event.key === 'Escape') {
          event.stopPropagation();
          onClose();
        }
      }}
      sx={{
        bgcolor: brand.aboutSurface,
        border: docked ? `1px solid ${brand.border}` : 0,
        borderRadius: docked ? '1.35rem' : 0,
        boxShadow: docked ? `0 .35rem 1.25rem ${brand.panelShadow}` : 'none',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        inset: docked ? 0 : undefined,
        overflow: 'hidden',
        position: docked ? 'absolute' : 'relative',
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: 'center',
          borderBottom: `1px solid ${brand.border}`,
          flexShrink: 0,
          px: 2,
          py: 1.5,
        }}
      >
        <HelpOutlined sx={{ color: brand.teal, flexShrink: 0 }} />
        <Typography
          component="h2"
          id="sign-in-help-title"
          ref={headingRef}
          tabIndex={-1}
          sx={{
            color: brand.teal,
            flex: 1,
            fontSize: '1.125rem',
            fontWeight: 750,
            lineHeight: 1.3,
          }}
        >
          Trouble signing in?
        </Typography>
        <IconButton aria-label="Close sign-in help" onClick={onClose} size="small">
          <Close />
        </IconButton>
      </Stack>
      <Box
        aria-label="Sign-in help topics"
        role="region"
        tabIndex={0}
        sx={{
          '&:focus-visible': { outlineOffset: -3 },
          flex: '1 1 0',
          minHeight: 0,
          minWidth: 0,
          overflowY: 'auto',
          overscrollBehaviorY: 'contain',
          p: 1.5,
          scrollbarWidth: 'thin',
        }}
      >
        <HelpIssueList compact issues={issues} />
      </Box>
    </Paper>
  );

  if (docked) return <Box sx={{ minWidth: 0, position: 'relative' }}>{panel}</Box>;

  return (
    <Drawer
      anchor="right"
      onClose={onClose}
      open
      slotProps={{
        paper: {
          'aria-labelledby': 'sign-in-help-title',
          'aria-modal': true,
          role: 'dialog',
          sx: { maxWidth: '100vw', overflow: 'hidden', width: 'min(100%, 26rem)' },
        },
      }}
    >
      {panel}
    </Drawer>
  );
};
