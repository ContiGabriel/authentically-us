import { accountCardSx, accountPageSx } from '../../theme/accountStyles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';

export const PortalFrame = ({
  children,
  labelledBy,
}: {
  children: ReactNode;
  labelledBy: string;
}) => (
  <Box
    aria-labelledby={labelledBy}
    component="section"
    sx={{
      ...accountPageSx,
      boxSizing: 'border-box',
      display: 'flex',
      flex: '1 0 auto',
      flexDirection: 'column',
      maxWidth: '68rem',
      mx: 'auto',
      width: '100%',
    }}
  >
    <Stack
      spacing={3}
      sx={{
        ...accountCardSx,
        '& h1': {
          fontSize: 'clamp(1.85rem, 4.5vw, 3rem)',
          letterSpacing: '-.045em',
          lineHeight: 1.08,
          m: 0,
        },
        flex: '1 0 auto',
      }}
    >
      {children}
    </Stack>
  </Box>
);
