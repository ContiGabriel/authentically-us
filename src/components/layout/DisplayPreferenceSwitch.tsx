import { brand } from '../../theme/tokens';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { useId } from 'react';
import type { ReactNode } from 'react';

export const DisplayPreferenceSwitch = ({
  checked,
  description,
  disabled = false,
  icon,
  label,
  onChange,
}: {
  checked: boolean;
  description: string;
  disabled?: boolean;
  icon: ReactNode;
  label: string;
  onChange: (checked: boolean) => void;
}) => {
  const id = useId();
  return (
    <FormControlLabel
      control={
        <Switch
          checked={checked}
          disabled={disabled}
          onChange={(_, value) => onChange(value)}
          slotProps={{
            input: {
              'aria-describedby': `${id}-description`,
              'aria-labelledby': `${id}-label`,
              role: 'switch',
            },
          }}
          sx={{ flexShrink: 0, mr: -0.5 }}
        />
      }
      disableTypography
      label={
        <Stack
          component="span"
          direction="row"
          spacing={1.25}
          sx={{ alignItems: 'flex-start', minWidth: 0 }}
        >
          <Box
            aria-hidden="true"
            component="span"
            sx={{
              alignItems: 'center',
              bgcolor: brand.tint,
              borderRadius: 1.5,
              color: brand.teal,
              display: 'flex',
              flex: '0 0 auto',
              height: '2.5rem',
              justifyContent: 'center',
              width: '2.5rem',
            }}
          >
            {icon}
          </Box>
          <Box component="span" sx={{ display: 'block', minWidth: 0 }}>
            <Typography
              component="span"
              id={`${id}-label`}
              sx={{ color: brand.teal, display: 'block', fontWeight: 750 }}
            >
              {label}
            </Typography>
            <Typography
              component="span"
              id={`${id}-description`}
              variant="body2"
              sx={{ color: brand.muted, display: 'block', lineHeight: 1.5 }}
            >
              {description}
            </Typography>
          </Box>
        </Stack>
      }
      labelPlacement="start"
      sx={{
        '&:hover': { bgcolor: brand.tint },
        alignItems: 'center',
        bgcolor: brand.surface,
        border: `1px solid ${brand.border}`,
        borderRadius: 2,
        gap: 1,
        justifyContent: 'space-between',
        m: 0,
        p: { sm: 1.5, xs: 1.25 },
        transition: 'background-color 160ms',
      }}
    />
  );
};
