import { Action } from '../components/Action';
import { ContactForm } from '../components/ContactForm';
import { routePaths } from '../routes/routePaths';
import { consultationLink, practiceContact, review } from '../site';
import { brand } from '../theme/tokens';
import ArrowOutward from '@mui/icons-material/ArrowOutward';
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
          color: '#fff',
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
            sx={{ color: '#e3eeeb', fontSize: 'clamp(1rem, 1.7vw, 1.2rem)', maxWidth: '34ch' }}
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
          alignItems: 'start',
          display: 'grid',
          gap: { md: 3, xs: 2 },
          gridTemplateColumns: { md: 'minmax(0, 1.3fr) minmax(0, 1fr)', xs: 'minmax(0, 1fr)' },
          mt: { md: 4, xs: 3 },
        }}
      >
        <ContactForm />
        <Stack aria-label={t('contactPage.visitorInformation')} component="aside" spacing={2}>
          <Paper
            component="section"
            sx={{
              bgcolor: brand.surface,
              borderColor: brand.border,
              borderRadius: 3,
              p: { sm: 3, xs: 2.5 },
            }}
            variant="outlined"
          >
            <Stack spacing={1.75}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: brand.teal }}>
                <PlaceOutlined aria-hidden="true" />
                <Typography component="h2" sx={{ fontWeight: 760 }} variant="h6">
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
                <Button
                  component={Link}
                  sx={{ textTransform: 'none' }}
                  to={routePaths.accessibility}
                >
                  {t('detailPages.accessAndParkingInformation')}
                </Button>
              </Stack>
              <Box
                sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
              >
                <Box
                  alt={t('detailPages.theCoachHouseExteriorSign')}
                  component="img"
                  loading="lazy"
                  src="/images/clinic/sign.jpg"
                  sx={{ aspectRatio: '4 / 3', borderRadius: 2, objectFit: 'cover', width: '100%' }}
                />
                <Box
                  alt={t('detailPages.insideTheAuthenticallyUsTherapyRoom')}
                  component="img"
                  loading="lazy"
                  src="/images/clinic/therapy-room.jpg"
                  sx={{ aspectRatio: '4 / 3', borderRadius: 2, objectFit: 'cover', width: '100%' }}
                />
              </Box>
            </Stack>
          </Paper>
          <Paper
            component="section"
            elevation={0}
            sx={{ bgcolor: brand.tint, borderRadius: 3, p: { sm: 3, xs: 2.5 } }}
          >
            <Stack spacing={1.25} sx={{ alignItems: 'flex-start' }}>
              <Typography component="h2" sx={{ fontWeight: 760 }} variant="h6">
                {t('contactPage.consultationTitle')}
              </Typography>
              <p>{t('contactPage.consultationBody')}</p>
              <Action calendar href={consultationLink}>
                {t('detailPages.bookAFreeConsultation')}
              </Action>
            </Stack>
          </Paper>
          <Button
            component="a"
            endIcon={<ArrowOutward />}
            href={review}
            sx={{ alignSelf: 'flex-start', textTransform: 'none' }}
          >
            {t('detailPages.leaveAGoogleReview')}
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};
