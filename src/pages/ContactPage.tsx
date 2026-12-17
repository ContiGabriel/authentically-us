import { ContactForm } from '../components/ContactForm';
import { routePaths } from '../routes/routePaths';
import { practiceContact } from '../site';
import { brand } from '../theme/tokens';
import DirectionsOutlined from '@mui/icons-material/DirectionsOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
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
      <Box
        component="header"
        sx={{
          bgcolor: brand.teal,
          borderRadius: 4,
          color: brand.white,
          display: 'grid',
          gridTemplateColumns: { md: '1.15fr 1fr', xs: 'minmax(0, 1fr)' },
          overflow: 'hidden',
        }}
      >
        <Stack
          spacing={2}
          sx={{ alignItems: 'flex-start', justifyContent: 'center', p: { lg: 6, sm: 5, xs: 3 } }}
        >
          <Typography
            component="h1"
            id="contact-title"
            sx={{
              color: 'inherit',
              fontSize: 'clamp(2.6rem, 5vw, 4.7rem)',
              fontWeight: 760,
              letterSpacing: '-.06em',
              lineHeight: 1,
            }}
          >
            {t('contactPage.heading')}
          </Typography>
          <Typography
            sx={{
              color: brand.onTealSoft,
              fontSize: 'clamp(1rem, 1.7vw, 1.2rem)',
              maxWidth: '34ch',
            }}
          >
            {t('contactPage.intro')}
          </Typography>
          <Stack spacing={1} sx={{ minWidth: 0 }}>
            <Stack
              component="a"
              direction="row"
              href={practiceContact.phoneHref}
              spacing={1}
              sx={{ alignItems: 'center', color: 'inherit', textUnderlineOffset: '.2em' }}
            >
              <PhoneOutlined aria-hidden="true" fontSize="small" />{' '}
              <span>{practiceContact.phone}</span>
            </Stack>
            <Stack
              component="a"
              direction="row"
              href={practiceContact.emailHref}
              spacing={1}
              sx={{
                alignItems: 'center',
                color: 'inherit',
                overflowWrap: 'anywhere',
                textUnderlineOffset: '.2em',
              }}
            >
              <EmailOutlined aria-hidden="true" fontSize="small" />{' '}
              <span>{practiceContact.email}</span>
            </Stack>
          </Stack>
        </Stack>
        <Box
          sx={{
            alignSelf: 'center',
            display: 'grid',
            justifyItems: 'center',
            pb: { md: 0, xs: 3 },
            px: 3,
            py: { md: 1 },
          }}
        >
          <Box
            alt={t('detailPages.exteriorOfAuthenticallyUsCic')}
            component="img"
            src="/images/clinic/exterior.jpg"
            sx={{
              aspectRatio: '1',
              clipPath: 'circle(43%)',
              objectFit: 'cover',
              width: { md: 'min(100%, 380px)', xs: 'min(100%, 230px)' },
            }}
          />
        </Box>
      </Box>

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
