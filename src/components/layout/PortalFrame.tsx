import { accountCardSx, accountPageSx } from '../../theme/accountStyles';
import { portalRecordWorkspaceMedia, portalWorkspaceMedia } from '../../theme/pageFlowStyles';
import { brand } from '../../theme/tokens';
import { ContextualHelpPanel } from '../help/ContextualHelpPanel';
import { compactHelpDockMedia, helpDockMedia, usePortalHelp } from '../help/PortalHelpContext';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useLocation } from '@tanstack/react-router';
import { useLayoutEffect, useRef } from 'react';
import type { HelpContentProps } from '../help/HelpCenter';
import type { ReactNode } from 'react';

export const PortalFrame = ({
  children,
  fillContent = false,
  fitRecords = false,
  heading,
  help,
  labelledBy,
  navigation,
}: {
  children: ReactNode;
  fillContent?: boolean;
  fitRecords?: boolean;
  heading: ReactNode;
  help?: HelpContentProps;
  labelledBy: string;
  navigation?: ReactNode;
}) => {
  const pathname = useLocation({ select: location => location.pathname });
  const { topic } = usePortalHelp();
  const wideEnough = useMediaQuery(helpDockMedia);
  const compactWidth = useMediaQuery(compactHelpDockMedia);
  const showHelp = Boolean(help && topic !== null);
  const dockedHelp = showHelp && wideEnough;
  const compactDock = dockedHelp && compactWidth;
  const contentRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <Box
      aria-labelledby={labelledBy}
      component="section"
      sx={{
        ...accountPageSx,
        boxSizing: 'border-box',
        display: 'flex',
        flex: '1 0 auto',
        flexDirection: 'column',
        maxWidth: { lg: dockedHelp ? '112rem' : navigation ? '86rem' : '68rem', xs: '68rem' },
        mx: 'auto',
        [portalWorkspaceMedia]: {
          flex: '1 1 0',
          minHeight: 0,
          paddingBlock: 'clamp(1rem, 2.4vh, 2rem)',
        },
        width: '100%',
      }}
    >
      <Box
        sx={{
          ...accountCardSx,
          '& h1': {
            fontSize: 'clamp(1.85rem, 4.5vw, 3rem)',
            letterSpacing: '-.045em',
            lineHeight: 1.08,
            m: 0,
          },
          display: 'grid',
          flex: '1 0 auto',
          gridTemplateAreas: {
            lg: navigation ? '"navigation heading" "navigation content"' : '"heading" "content"',
            xs: navigation ? '"heading" "navigation" "content"' : '"heading" "content"',
          },
          gridTemplateColumns: {
            lg: navigation ? '15.5rem minmax(0, 1fr)' : 'minmax(0, 1fr)',
            xs: 'minmax(0, 1fr)',
          },
          gridTemplateRows: { lg: 'auto 1fr', xs: navigation ? 'auto auto 1fr' : 'auto 1fr' },
          rowGap: 3,
          ...(navigation && { padding: { lg: 0, xs: 'clamp(1.25rem, 3vw, 2.25rem)' } }),
          [portalWorkspaceMedia]: {
            flex: '1 1 0',
            gridTemplateRows: 'auto minmax(0, 1fr)',
            minHeight: 0,
            ...(fillContent && { overflow: 'hidden' }),
            rowGap: 0,
            ...(dockedHelp && {
              gridTemplateAreas: compactDock
                ? '"heading help" "navigation help" "content help"'
                : '"navigation heading help" "navigation content help"',
              gridTemplateColumns: compactDock
                ? 'minmax(0, 1fr) minmax(19rem, 22rem)'
                : '15.5rem minmax(0, 1fr) minmax(20rem, 25rem)',
              gridTemplateRows: compactDock ? 'auto auto minmax(0, 1fr)' : 'auto minmax(0, 1fr)',
            }),
          },
        }}
      >
        <Box
          sx={{
            gridArea: 'heading',
            minWidth: 0,
            ...(navigation && { pt: { lg: 4.5 }, px: { lg: 4.5 } }),
            [portalWorkspaceMedia]: {
              borderBottom: `1px solid ${brand.border}`,
              pb: 2.5,
              ...(navigation && { pt: 3 }),
            },
          }}
        >
          {heading}
        </Box>
        {navigation && (
          <Box
            sx={{
              bgcolor: { lg: brand.aboutSurface },
              borderRadius: { lg: '1.3rem 0 0 1.3rem' },
              borderRight: { lg: `1px solid ${brand.border}` },
              gridArea: 'navigation',
              minWidth: 0,
              p: { lg: 2 },
              [portalWorkspaceMedia]: {
                minHeight: 0,
                overflowY: 'auto',
                overscrollBehaviorY: 'contain',
                scrollbarWidth: 'thin',
              },
              ...(compactDock && {
                bgcolor: 'transparent',
                borderRadius: 0,
                borderRight: 0,
                pb: { lg: 0 },
                pt: { lg: 1.5 },
                px: { lg: 4.5 },
              }),
            }}
          >
            <Box
              sx={{
                maxHeight: { lg: 'calc(100dvh - 9rem)' },
                overflowY: { lg: 'auto' },
                [portalWorkspaceMedia]: {
                  maxHeight: 'none',
                  overflowY: 'visible',
                  position: 'static',
                },
                position: { lg: 'sticky' },
                pt: { lg: 2 },
                ...(compactDock && { pt: { lg: 0 } }),
                top: '8rem',
              }}
            >
              {navigation}
            </Box>
          </Box>
        )}
        <Box
          aria-labelledby={labelledBy}
          ref={contentRef}
          role="region"
          tabIndex={0}
          sx={{
            gridArea: 'content',
            minWidth: 0,
            position: 'relative',
            ...(navigation && { pb: { lg: 4.5 }, px: { lg: 4.5 } }),
            [portalWorkspaceMedia]: {
              '&:focus-visible': { outlineOffset: -3 },
              minHeight: 0,
              overflowY: 'auto',
              overscrollBehaviorY: 'contain',
              pt: 3,
              scrollbarGutter: 'stable',
              scrollbarWidth: 'thin',
              ...(fillContent && { p: 0, scrollbarGutter: 'auto' }),
            },
            ...(fitRecords && {
              [portalRecordWorkspaceMedia]: { pb: 2, pt: 2, scrollbarGutter: 'auto' },
            }),
          }}
        >
          <Stack
            spacing={3}
            sx={
              fillContent
                ? {
                    [portalWorkspaceMedia]: {
                      '& > .MuiAlert-root': { flexShrink: 0, mt: 1.5, mx: 2 },
                      height: '100%',
                      minHeight: 0,
                    },
                  }
                : fitRecords
                  ? { [portalRecordWorkspaceMedia]: { height: '100%', minHeight: 0 } }
                  : undefined
            }
          >
            {children}
          </Stack>
        </Box>
        {dockedHelp && help && <ContextualHelpPanel {...help} docked />}
      </Box>
      {showHelp && !dockedHelp && help && <ContextualHelpPanel {...help} docked={false} />}
    </Box>
  );
};
