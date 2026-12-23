import { brand, darkBrand, lightBrand, type BrandPalette } from '../../theme/tokens';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import { useColorScheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

const themeChoices = [
  { colours: [lightBrand], value: 'light' },
  { colours: [darkBrand], value: 'dark' },
  { colours: [lightBrand, darkBrand], value: 'system' },
] as const;

const ThemePreview = ({ colours }: { colours: readonly BrandPalette[] }) => (
  <Box
    aria-hidden="true"
    component="span"
    sx={{
      border: `1px solid ${brand.border}`,
      borderRadius: 1.25,
      display: 'flex',
      gridArea: 'preview',
      height: '4.25rem',
      overflow: 'hidden',
    }}
  >
    {colours.map(palette => (
      <Box
        component="span"
        key={palette.paper}
        sx={{
          bgcolor: palette.paper,
          display: 'flex',
          flex: 1,
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <Box component="span" sx={{ bgcolor: palette.teal, height: '.6rem', width: '100%' }} />
        <Box component="span" sx={{ display: 'grid', flex: 1, gap: 0.5, p: 0.75 }}>
          <Box
            component="span"
            sx={{ color: palette.teal, fontSize: '1.25rem', fontWeight: 760, lineHeight: 1 }}
          >
            Aa
          </Box>
          <Box
            component="span"
            sx={{ bgcolor: palette.action, borderRadius: 1, height: '.4rem', width: '56%' }}
          />
          <Box
            component="span"
            sx={{ bgcolor: palette.muted, borderRadius: 1, height: '.2rem', width: '83%' }}
          />
        </Box>
      </Box>
    ))}
  </Box>
);

export const ColourThemePicker = () => {
  const { t } = useTranslation();
  const { mode, setMode } = useColorScheme();
  const id = useId();
  const activeMode = mode ?? 'light';

  return (
    <FormControl fullWidth>
      <FormLabel
        id={id}
        sx={{
          '&.Mui-focused': { color: brand.teal },
          color: brand.teal,
          fontSize: '1rem',
          fontWeight: 750,
          mb: 1.25,
        }}
      >
        {t('displayPreferences.theme')}
      </FormLabel>
      <RadioGroup
        aria-labelledby={id}
        value={activeMode}
        onChange={(_, value) => setMode(value as 'light' | 'dark' | 'system')}
        sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
      >
        {themeChoices.map(choice => (
          <FormControlLabel
            key={choice.value}
            control={<Radio size="small" sx={{ gridArea: 'radio', p: 0.25 }} />}
            disableTypography
            label={
              <Box component="span" sx={{ display: 'contents' }}>
                <ThemePreview colours={choice.colours} />
                <Typography
                  component="span"
                  variant="body2"
                  sx={{
                    color: brand.ink,
                    fontWeight: 650,
                    gridArea: 'label',
                    lineHeight: 1.3,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {t(`displayPreferences.${choice.value}`)}
                </Typography>
              </Box>
            }
            sx={{
              '&:hover': {
                bgcolor: activeMode === choice.value ? brand.practitionerAdminSurface : brand.tint,
              },
              alignItems: 'center',
              bgcolor: activeMode === choice.value ? brand.practitionerAdminSurface : brand.surface,
              border: `1px solid ${activeMode === choice.value ? brand.action : brand.bookingControlBorder}`,
              borderRadius: 2,
              columnGap: 0.25,
              cursor: 'pointer',
              display: 'grid',
              gridTemplateAreas: '"preview preview" "radio label"',
              gridTemplateColumns: 'auto minmax(0, 1fr)',
              gridTemplateRows: '4.25rem 1fr',
              m: 0,
              minWidth: 0,
              p: { sm: 1, xs: 0.75 },
              rowGap: 1,
              transition: 'background-color 160ms, border-color 160ms',
            }}
            value={choice.value}
          />
        ))}
      </RadioGroup>
    </FormControl>
  );
};
