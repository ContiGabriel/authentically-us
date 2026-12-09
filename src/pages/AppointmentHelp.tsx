import { routePaths } from '../routes/routePaths';
import { practiceContact } from '../site';
import { brand } from '../theme/tokens';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const AppointmentHelp = () => {
  const { t } = useTranslation();
  return (
    <Stack
      component="article"
      spacing={3}
      sx={{ maxWidth: '56rem', mx: 'auto', px: { sm: 4, xs: 2 }, py: { md: 7, xs: 4 } }}
    >
      <Link to={routePaths.clientAppointments}>{t('appointmentHelp.backToAppointments')}</Link>
      <Typography
        component="h1"
        sx={{ fontSize: 'clamp(2rem, 5vw, 3.65rem)', fontWeight: 760, letterSpacing: '-.05em' }}
      >
        {t('appointmentHelp.title')}
      </Typography>
      <Paper
        sx={{
          bgcolor: brand.surface,
          borderColor: brand.border,
          borderRadius: 3,
          p: { sm: 4, xs: 2.5 },
        }}
        variant="outlined"
      >
        <Stack spacing={3}>
          <section>
            <Typography component="h2" sx={{ fontWeight: 760, mb: 0.75 }} variant="h6">
              {t('appointmentHelp.cancelHeading')}
            </Typography>
            <p>{t('appointmentHelp.cancelBody')}</p>
          </section>
          <section>
            <Typography component="h2" sx={{ fontWeight: 760, mb: 0.75 }} variant="h6">
              {t('appointmentHelp.changeHeading')}
            </Typography>
            <p>{t('appointmentHelp.changeBody')}</p>
          </section>
          <section>
            <Typography component="h2" sx={{ fontWeight: 760, mb: 0.75 }} variant="h6">
              {t('appointmentHelp.contactHeading')}
            </Typography>
            <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }} useFlexGap>
              <Button
                component="a"
                href={practiceContact.emailHref}
                sx={{ textTransform: 'none' }}
                variant="outlined"
              >
                {t('myAppointments.emailThePractice')}
              </Button>
              <Button component="a" href={practiceContact.phoneHref} variant="outlined">
                {practiceContact.phone}
              </Button>
            </Stack>
          </section>
        </Stack>
      </Paper>
    </Stack>
  );
};
