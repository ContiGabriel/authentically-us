import { brand } from '../../theme/tokens';
import Replay from '@mui/icons-material/Replay';
import Box from '@mui/material/Box';

export type ResourceStep = { count?: number; label: string; text: string };

export const ResourceSteps = ({ steps }: { steps: ResourceStep[] }) => (
  <Box
    component="ol"
    role="list"
    sx={{
      display: 'grid',
      gap: 1,
      gridTemplateColumns: { sm: 'repeat(2, minmax(0, 1fr))', xs: 'minmax(0, 1fr)' },
      listStyle: 'none',
      mb: 0,
      mt: 2.5,
      p: 0,
    }}
  >
    {steps.map(({ count, label, text }, index) => (
      <Box
        component="li"
        key={label}
        sx={{
          alignItems: 'start',
          bgcolor: brand.tint,
          borderRadius: 2,
          display: 'grid',
          gap: 1.25,
          gridTemplateColumns: 'auto minmax(0, 1fr)',
          lineHeight: 1.45,
          p: 1.5,
        }}
      >
        <Box
          aria-hidden={count === undefined ? true : undefined}
          component="span"
          sx={{
            bgcolor: count === undefined ? brand.welcomeLeftWave : brand.tealSurface,
            borderRadius: 1.5,
            color: count === undefined ? brand.teal : brand.white,
            display: 'grid',
            fontSize: '1.25rem',
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 750,
            minHeight: '2.45rem',
            minWidth: '2.45rem',
            placeItems: 'center',
          }}
        >
          {count ?? (steps[0]?.count !== undefined ? <Replay fontSize="small" /> : index + 1)}
        </Box>
        <Box component="span">
          <Box component="strong" sx={{ color: brand.teal, display: 'block', mb: 0.3 }}>
            {label}
          </Box>
          {text}
        </Box>
      </Box>
    ))}
  </Box>
);
