import { useBusinessDetails } from '../../queries/businessQueries';
import { routePaths } from '../../routes/routePaths';
import { emailHref, telephoneHref } from '../../services/businessDetails';
import { accountCardSx } from '../../theme/accountStyles';
import { customBookingSx } from '../../theme/bookingStyles';
import { brand } from '../../theme/tokens';
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import type { BookingConfirmation } from '../../services/bookingService/interfaces';

export type BookingReceiptDetails = {
  duration: number;
  reference: string;
  replacementNeedsAttention?: boolean;
  rescheduled?: boolean;
  start: string;
  submitted: BookingConfirmation;
};

export const BookingReceipt = ({
  duration,
  reference,
  replacementNeedsAttention,
  rescheduled,
  start,
  submitted,
}: BookingReceiptDetails) => {
  const { i18n, t } = useTranslation();
  const practiceContact = useBusinessDetails();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titleRef.current?.focus();
  }, []);
  const date = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'full',
    timeZone: 'Europe/London',
  });
  const time = new Intl.DateTimeFormat(i18n.language, {
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });
  const starts = new Date(start);
  const ends = new Date(starts.getTime() + duration * 60_000);
  const name = [submitted.firstName, submitted.lastName]
    .map(value => String(value ?? '').trim())
    .join(' ');
  const email = String(submitted.email ?? '').trim();
  const phone = String(submitted.phone ?? '').trim();
  const information = String(submitted.information ?? '').trim();

  return (
    <Box
      component="section"
      aria-labelledby="portal-title"
      sx={{ ...accountCardSx, ...customBookingSx }}
    >
      <Stack spacing={3}>
        <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <Box
            sx={{
              alignItems: 'center',
              bgcolor: brand.accountSuccessSurface,
              borderRadius: '50%',
              color: brand.teal,
              display: 'flex',
              height: 60,
              justifyContent: 'center',
              width: 60,
            }}
          >
            <CheckCircleOutlined sx={{ fontSize: 36 }} />
          </Box>
          <Typography
            component="h1"
            id="portal-title"
            ref={titleRef}
            tabIndex={-1}
            variant="h5"
            sx={{
              '&&': { fontSize: 'clamp(1.85rem, 4vw, 2.6rem)', letterSpacing: '-.045em' },
              fontWeight: 750,
            }}
          >
            {t(
              rescheduled
                ? 'customBooking.appointmentRescheduled'
                : 'customBooking.appointmentBooked',
            )}
          </Typography>
          <Typography color="text.secondary">
            {t('customBooking.bookingSuccessIntro', {
              name: String(submitted.firstName ?? '').trim(),
            })}
          </Typography>
        </Stack>
        {replacementNeedsAttention && (
          <Alert severity="warning">{t('customBooking.replacementNeedsAttention')}</Alert>
        )}

        <Paper
          variant="outlined"
          sx={{
            bgcolor: brand.tint,
            borderColor: brand.border,
            borderRadius: 3,
            p: { sm: 2.5, xs: 2 },
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
            <CalendarMonthOutlined sx={{ color: brand.teal, fontSize: 28 }} />
            <Stack spacing={0.75}>
              <Typography
                component="h2"
                variant="h6"
                sx={{ '&&': { fontSize: '1.25rem' }, fontWeight: 750 }}
              >
                {t('siteLayout.bookADiscoveryCall')}
              </Typography>
              <Typography sx={{ fontWeight: 650 }}>{date.format(starts)}</Typography>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <AccessTimeOutlined fontSize="small" sx={{ color: brand.teal }} />
                <Typography>
                  {time.format(starts)} – {time.format(ends)}
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  · {t('customBooking.discoveryDuration', { duration })}
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        </Paper>

        <Stack spacing={1.5}>
          <Typography
            component="h2"
            variant="subtitle1"
            sx={{ '&&': { fontSize: '1.15rem' }, fontWeight: 750 }}
          >
            {t('customBooking.yourDetails')}
          </Typography>
          <Box
            component="dl"
            sx={{
              '& dd': { fontWeight: 600, m: 0, overflowWrap: 'anywhere' },
              '& dt': { color: brand.muted, fontSize: '.875rem' },
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { sm: 'repeat(2, minmax(0, 1fr))', xs: 'minmax(0, 1fr)' },
              m: 0,
            }}
          >
            {[
              [t('customBooking.fullName'), name],
              [t('customBooking.emailAddress'), email],
              [t('customBooking.phone'), phone],
            ].map(([label, value]) => (
              <Box key={label}>
                <Typography component="dt">{label}</Typography>
                <Typography component="dd">{value}</Typography>
              </Box>
            ))}
            {information && (
              <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
                <Typography component="dt">
                  {t('customBooking.additionalInformationProvided')}
                </Typography>
                <Typography component="dd" sx={{ whiteSpace: 'pre-wrap' }}>
                  {information}
                </Typography>
              </Box>
            )}
            <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
              <Typography component="dt">{t('customBooking.referenceLabel')}</Typography>
              <Typography component="dd" variant="body2">
                {reference}
              </Typography>
            </Box>
          </Box>
        </Stack>
        <Divider />
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
          <EmailOutlined sx={{ color: brand.teal, mt: 0.25 }} />
          <Stack spacing={0.75} sx={{ minWidth: 0 }}>
            <Typography
              component="h2"
              variant="subtitle1"
              sx={{ '&&': { fontSize: '1.15rem' }, fontWeight: 750 }}
            >
              {t('customBooking.confirmationEmailTitle')}
            </Typography>
            <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
              {t(
                rescheduled
                  ? 'customBooking.rescheduledEmailBody'
                  : 'customBooking.confirmationEmailBody',
                { email },
              )}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {t('customBooking.confirmationEmailHelp')}
            </Typography>
          </Stack>
        </Stack>
        <Stack spacing={0.75}>
          <Typography
            component="h2"
            variant="subtitle1"
            sx={{ '&&': { fontSize: '1.15rem' }, fontWeight: 750 }}
          >
            {t('customBooking.cancellationTitle')}
          </Typography>
          <Typography variant="body2">{t('customBooking.cancellationInstructions')}</Typography>
          <Typography variant="body2">
            <Trans
              components={{
                email: <a href={emailHref(practiceContact.email)} />,
                phone: <a href={telephoneHref(practiceContact.phone)} />,
              }}
              i18nKey="customBooking.cancellationContact"
              values={{ email: practiceContact.email, phone: practiceContact.phone }}
            />
          </Typography>
        </Stack>
        <Button
          component={Link}
          replace
          to={routePaths.home}
          variant="contained"
          sx={{ alignSelf: { sm: 'center', xs: 'stretch' } }}
        >
          {t('customBooking.returnHome')}
        </Button>
      </Stack>
    </Box>
  );
};
