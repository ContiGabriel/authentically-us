import { portalWorkspaceMedia } from '../../theme/pageFlowStyles';
import { portalSplitScrollSx, portalSplitWide } from '../../theme/portalSplitStyles';
import { brand } from '../../theme/tokens';
import Box from '@mui/material/Box';
import type { ReactNode, RefObject } from 'react';

export const PortalSplitWorkspace = ({
  details,
  list,
  listRef,
  reading,
}: {
  details: ReactNode;
  list: ReactNode;
  listRef: RefObject<HTMLDivElement | null>;
  reading: boolean;
}) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      minWidth: 0,
      [portalSplitWide]: {
        gridTemplateColumns: 'minmax(13rem, .85fr) minmax(0, 1.45fr)',
        height: 'clamp(24rem, 57dvh, 39rem)',
        [portalWorkspaceMedia]: { height: 'auto' },
      },
      [portalWorkspaceMedia]: { flex: '1 1 0', gridTemplateRows: 'minmax(0, 1fr)', minHeight: 0 },
    }}
  >
    <Box
      ref={listRef}
      tabIndex={-1}
      sx={{
        ...portalSplitScrollSx,
        display: reading ? 'none' : 'block',
        [portalSplitWide]: {
          borderRight: `1px solid ${brand.border}`,
          display: 'block',
          minHeight: 0,
          overflowY: 'auto',
          overscrollBehaviorY: 'contain',
          scrollbarWidth: 'thin',
        },
      }}
    >
      {list}
    </Box>
    <Box
      sx={{
        display: reading ? 'flex' : 'none',
        minWidth: 0,
        [portalSplitWide]: { display: 'flex', minHeight: 0 },
        [portalWorkspaceMedia]: { minHeight: 0 },
      }}
    >
      {details}
    </Box>
  </Box>
);
