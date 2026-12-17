import { brand } from '../../theme/tokens';
import { styled } from '@mui/material/styles';

const panelStyle = {
  '&& h2': { fontSize: 'clamp(1.2rem, 2vw, 1.45rem)', letterSpacing: '-.025em' },
  '&& p': { fontSize: '1rem', marginTop: '.5rem' },
  backgroundColor: brand.surface,
  border: `1px solid ${brand.border}`,
  borderRadius: '1rem',
  minWidth: 0,
  padding: 'clamp(1rem, 2.5vw, 1.75rem)',
};
export const PortalCard = styled('section')(panelStyle);
