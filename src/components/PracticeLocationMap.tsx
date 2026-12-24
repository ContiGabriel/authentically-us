import { practiceAddress, type BusinessDetails } from '../services/businessDetails';
import { brand } from '../theme/tokens';
import { useCookiePreferences } from './privacy/CookiePreferencesContext';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { SxProps, Theme } from '@mui/material/styles';

export const PracticeLocationMap = ({
  details,
  sx = [],
}: {
  details: BusinessDetails;
  sx?: SxProps<Theme>;
}) => {
  const { t } = useTranslation();
  const { allow, choices } = useCookiePreferences();
  const mapUrl =
    'https://maps.google.com/maps?output=embed&q=' +
    encodeURIComponent(details.name + ', ' + practiceAddress(details));

  if (!choices.maps)
    return (
      <Stack
        spacing={1.5}
        sx={[
          {
            alignItems: 'center',
            bgcolor: brand.tint,
            border: `1px solid ${brand.border}`,
            borderRadius: 2,
            justifyContent: 'center',
            minHeight: { sm: 300, xs: 250 },
            p: 2,
            textAlign: 'center',
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <Typography component="h3" variant="h6">
          {t('cookiePreferences.maps')}
        </Typography>
        <Typography color="text.secondary" variant="body2">
          {t('cookiePreferences.mapsDescription')}
        </Typography>
        <Button onClick={() => allow('maps')} variant="outlined">
          {t('cookiePreferences.loadMap')}
        </Button>
      </Stack>
    );

  return (
    <Box
      component="iframe"
      loading="lazy"
      referrerPolicy="no-referrer"
      src={mapUrl}
      sx={[
        {
          border: 0,
          borderRadius: 2,
          display: 'block',
          height: { sm: 300, xs: 250 },
          width: '100%',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      title={t('contactPage.locationMap')}
    />
  );
};
