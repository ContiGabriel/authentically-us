import { portalRecordWorkspaceMedia } from '../../theme/pageFlowStyles';
import Box, { type BoxProps } from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import { useLayoutEffect, useRef } from 'react';

export const PortalRecordStack = styled(Stack)({
  [portalRecordWorkspaceMedia]: {
    '& > :not([data-portal-record-list])': { flexShrink: 0 },
    flex: '1 1 0',
    minHeight: 0,
  },
});

export const PortalRecordList = ({
  children,
  resetKey,
  sx = [],
  ...props
}: BoxProps & {
  resetKey?: number | string;
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [resetKey]);

  return (
    <Box
      data-portal-record-list
      ref={listRef}
      role="region"
      tabIndex={0}
      {...props}
      sx={[
        {
          minWidth: 0,
          [portalRecordWorkspaceMedia]: {
            '&:focus-visible': { outlineOffset: -3 },
            flex: '1 1 0',
            minHeight: '8rem',
            overflowY: 'auto',
            pb: 0.5,
            pr: 0.5,
            scrollbarGutter: 'stable',
            scrollbarWidth: 'thin',
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
};
