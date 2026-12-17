import { ContactForm } from '../components/ContactForm';
import { ContactHeader } from '../components/ContactHeader';
import { routePaths } from '../routes/routePaths';
import { brand } from '../theme/tokens';
import DirectionsOutlined from '@mui/icons-material/DirectionsOutlined';
import PlaceOutlined from '@mui/icons-material/PlaceOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const ContactPage = () => {
  const { t } = useTranslation();
  const address =
    t('detailPages.theCoachHouseUnits12') + ' ' + t('detailPages.churchLaneNortonWorcesterWr52ps');
  const directions =
    'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address);
  const mapUrl =
    'https://maps.google.com/maps?output=embed&q=' +
    encodeURIComponent('Authentically Us CIC, ' + address);

  return (
    <Box
      aria-labelledby="contact-title"
      component="article"
      sx={{
        maxWidth: '96rem',
        mx: 'auto',
        px: 'clamp(1rem, 5vw, 4.85rem)',
        py: 'clamp(2rem, 4vw, 4rem)',
      }}
    >
      <ContactHeader />

      <Box
        sx={{
          alignItems: 'stretch',
          display: 'grid',
          gap: { md: 3, xs: 2 },
          gridTemplateColumns: { md: 'minmax(0, 1.3fr) minmax(0, 1fr)', xs: 'minmax(0, 1fr)' },
          mt: { md: 4, xs: 3 },
        }}
      >
        <ContactForm />
        <Paper
          aria-labelledby="visitor-information-title"
          component="aside"
          sx={{
            bgcolor: brand.surface,
            borderColor: brand.border,
            borderRadius: 3,
            p: { sm: 3, xs: 2.5 },
          }}
          variant="outlined"
        >
          <Stack spacing={1.75} sx={{ height: '100%' }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: brand.teal }}>
              <PlaceOutlined aria-hidden="true" />
              <Typography
                component="h2"
                id="visitor-information-title"
                sx={{ fontWeight: 760 }}
                variant="h6"
              >
                {t('detailPages.visitUsInWorcester')}
              </Typography>
            </Stack>
            <Box component="address" sx={{ fontStyle: 'normal', lineHeight: 1.6 }}>
              {t('detailPages.theCoachHouseUnits12')}
              <br />
              {t('detailPages.churchLaneNortonWorcesterWr52ps')}
            </Box>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }} useFlexGap>
              <Button
                component="a"
                href={directions}
                rel="noopener noreferrer"
                startIcon={<DirectionsOutlined />}
                sx={{ textTransform: 'none' }}
                target="_blank"
                variant="outlined"
              >
                {t('contactPage.directions')}
              </Button>
              <Button component={Link} sx={{ textTransform: 'none' }} to={routePaths.accessibility}>
                {t('detailPages.accessAndParkingInformation')}
              </Button>
            </Stack>
            <Box
              component="iframe"
              loading="lazy"
              referrerPolicy="no-referrer"
              src={mapUrl}
              sx={{
                border: 0,
                borderRadius: 2,
                display: 'block',
                flexGrow: { md: 1 },
                height: { sm: 300, xs: 250 },
                width: '100%',
              }}
              title={t('contactPage.locationMap')}
            />
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
};
