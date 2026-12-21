import { ContactForm } from '../components/ContactForm';
import { ContactHeader } from '../components/ContactHeader';
import { PracticeLocationMap } from '../components/PracticeLocationMap';
import { useBusinessDetails } from '../queries/businessQueries';
import { routePaths } from '../routes/routePaths';
import { practiceDirectionsHref } from '../services/businessDetails';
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
  const details = useBusinessDetails();

  return (
    <Box
      aria-labelledby="contact-title"
      component="article"
      sx={{
        '--photo-content-inline-padding': 'clamp(1rem, 5vw, 4.85rem)',
        maxWidth: '96rem',
        mx: 'auto',
        pb: 'clamp(2rem, 4vw, 4rem)',
        pt: {
          md: 'clamp(1.75rem, 2vw, 2.75rem)',
          xs: 'var(--photo-header-top-padding, clamp(2rem, 4vw, 4rem))',
        },
        px: 'var(--photo-content-inline-padding)',
      }}
    >
      <ContactHeader />

      <Box
        sx={{
          alignItems: 'stretch',
          display: 'grid',
          gap: { md: 3, xs: 2 },
          gridTemplateColumns: { md: 'minmax(0, 1.3fr) minmax(0, 1fr)', xs: 'minmax(0, 1fr)' },
          mt: { md: 2, xs: 3 },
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
                {t('contactPage.visitUs')}
              </Typography>
            </Stack>
            <Box component="address" sx={{ fontStyle: 'normal', lineHeight: 1.6 }}>
              {details.addressLine1}
              <br />
              {details.addressLine2}
            </Box>
            {details.openingHours && (
              <Box>
                <Typography component="h3" sx={{ fontWeight: 700 }} variant="subtitle1">
                  {t('contactPage.openingHours')}
                </Typography>
                <Typography sx={{ whiteSpace: 'pre-line' }}>{details.openingHours}</Typography>
              </Box>
            )}
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }} useFlexGap>
              <Button
                component="a"
                href={practiceDirectionsHref(details)}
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
              <Button component={Link} sx={{ textTransform: 'none' }} to={routePaths.whereWeAre}>
                {t('whereWeAre.arrivalGuide')}
              </Button>
            </Stack>
            <PracticeLocationMap details={details} sx={{ flexGrow: { md: 1 } }} />
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
};
