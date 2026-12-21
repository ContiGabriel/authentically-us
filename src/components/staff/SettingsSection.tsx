import { brand } from '../../theme/tokens';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId, type ReactNode } from 'react';
import type { SvgIconComponent } from '@mui/icons-material';

export const SettingsSection = ({
  children,
  description,
  icon: Icon,
  title,
}: {
  children: ReactNode;
  description?: string;
  icon: SvgIconComponent;
  title: string;
}) => {
  const headingId = useId();
  return (
    <Stack
      aria-labelledby={headingId}
      component="section"
      spacing={2.5}
      sx={{
        bgcolor: brand.surface,
        border: `1px solid ${brand.border}`,
        borderRadius: '1rem',
        minWidth: 0,
        p: { sm: 2.5, xs: 2 },
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Box
          sx={{
            bgcolor: brand.tint,
            borderRadius: 1,
            color: brand.teal,
            display: 'grid',
            flexShrink: 0,
            height: 42,
            placeItems: 'center',
            width: 42,
          }}
        >
          <Icon aria-hidden />
        </Box>
        <Stack spacing={0.4} sx={{ minWidth: 0 }}>
          <Typography
            component="h2"
            id={headingId}
            sx={{ '&&': { fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-.025em' } }}
          >
            {title}
          </Typography>
          {description && (
            <Typography color="text.secondary" variant="body2">
              {description}
            </Typography>
          )}
        </Stack>
      </Stack>
      <Stack spacing={2}>{children}</Stack>
    </Stack>
  );
};
