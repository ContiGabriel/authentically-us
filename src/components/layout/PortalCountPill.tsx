import { brand } from '../../theme/tokens';
import Box from '@mui/material/Box';

export const PortalCountPill = ({ count }: { count: number }) => (
  <Box
    aria-hidden
    component="span"
    sx={{
      bgcolor: brand.discoveryHover,
      borderRadius: 999,
      color: 'common.white',
      display: 'inline-grid',
      flexShrink: 0,
      fontSize: '0.75rem',
      fontVariantNumeric: 'tabular-nums',
      fontWeight: 700,
      height: 22,
      letterSpacing: 0,
      lineHeight: 1,
      minWidth: 22,
      placeItems: 'center',
      px: 0.5,
    }}
  >
    <Box component="span" sx={{ textBoxEdge: 'cap alphabetic', textBoxTrim: 'trim-both' }}>
      {count > 99 ? '99+' : count}
    </Box>
  </Box>
);
