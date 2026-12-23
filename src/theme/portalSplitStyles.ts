import { portalWorkspaceMedia } from './pageFlowStyles';
import { brand } from './tokens';
import type { CSSObject } from '@mui/material/styles';

export const portalSplitWide = '@container (min-width: 630px)';

export const portalSplitPanelSx: CSSObject = {
  borderColor: brand.border,
  borderRadius: '1rem',
  containerType: 'inline-size',
  minWidth: 0,
  overflow: 'hidden',
  [portalWorkspaceMedia]: {
    border: 0,
    borderRadius: 0,
    display: 'flex',
    flex: '1 1 0',
    flexDirection: 'column',
    minHeight: '20rem',
  },
};

export const portalSplitBodySx: CSSObject = {
  [portalWorkspaceMedia]: {
    display: 'flex',
    flex: '1 1 0',
    flexDirection: 'column',
    minHeight: 0,
  },
};

export const portalSplitScrollSx: CSSObject = {
  minHeight: 0,
  minWidth: 0,
  [portalSplitWide]: { overflowY: 'auto', overscrollBehaviorY: 'contain', scrollbarWidth: 'thin' },
  [portalWorkspaceMedia]: {
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    scrollbarWidth: 'thin',
  },
};
