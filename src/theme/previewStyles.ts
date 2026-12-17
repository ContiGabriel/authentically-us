import { brand } from './tokens';
import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

export const PreviewRecords = styled('ul')({
  listStyle: 'none',
  padding: 0,
  margin: '1rem 0 0',
  '& li': {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '.45rem 1rem',
    padding: '.8rem 0',
    borderBottom: `1px solid ${brand.previewBorder}`,
  },
});

export const ReportControls = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '.9rem',
});

export const ReportMetrics = styled('dl')({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
  gap: '.8rem',
  margin: '1.3rem 0',
  '& dd': {
    margin: '.4rem 0 0',
    color: brand.teal,
    fontSize: 'clamp(1.4rem, 3vw, 2.1rem)',
    fontWeight: '760',
  },
});

export const ReportTableWrap = styled(Box)({
  overflowX: 'auto',
  border: `1px solid ${brand.previewBorder}`,
  borderRadius: '.75rem',
});

export const ReportTable = styled('table')({
  width: '100%',
  minWidth: '30rem',
  borderCollapse: 'collapse',
  '& caption, & th, & td': { padding: '.85rem', textAlign: 'left' },
  '& caption': { fontWeight: '750', background: brand.previewHeadingSurface },
  '& tr': { borderTop: `1px solid ${brand.previewBorder}` },
  '& td, & th:not(:first-of-type)': { textAlign: 'right' },
});
