import { translateError } from '../../i18n/translateError';
import { emailHref, telephoneHref } from '../../services/businessDetails';
import { accountCardSx } from '../../theme/accountStyles';
import { customBookingSx } from '../../theme/bookingStyles';
import { brand } from '../../theme/tokens';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import PendingActionsOutlined from '@mui/icons-material/PendingActionsOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const BookingNeedsChecking = ({
  busy,
  email,
  error,
  onRetry,
  phone,
  reference,
}: {
  busy: boolean;
  email: string;
  error: string;
  onRetry: () => void;
  phone: string;
  reference: string;
}) => {
  const { t } = useTranslation();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'unavailable'>('idle');

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <Box
      aria-busy={busy}
      aria-labelledby="booking-check-title"
      component="section"
      sx={{ ...accountCardSx, ...customBookingSx }}
    >
      <Stack spacing={2.5}>
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={2}
          sx={{ alignItems: { sm: 'flex-start', xs: 'stretch' } }}
        >
          <Box
            sx={{
              bgcolor: brand.tint,
              borderRadius: '1rem',
              color: brand.teal,
              display: 'grid',
              flexShrink: 0,
              height: 54,
              placeItems: 'center',
              width: 54,
            }}
          >
            <PendingActionsOutlined aria-hidden sx={{ fontSize: 30 }} />
          </Box>
          <Stack spacing={1}>
            <Typography
              component="h2"
              id="booking-check-title"
              ref={titleRef}
              tabIndex={-1}
              sx={{
                '&:focus': { outline: 'none' },
                '&&': {
                  fontSize: 'clamp(1.5rem, 3vw, 2rem)',
                  fontWeight: 750,
                  letterSpacing: '-.035em',
                },
              }}
            >
              {t('customBooking.bookingNeedsChecking')}
            </Typography>
            <Typography component="div" color="text.secondary">
              {t('customBooking.bookingNeedsCheckingHelp')}
            </Typography>
          </Stack>
        </Stack>

        <Paper
          variant="outlined"
          sx={{
            bgcolor: brand.aboutSurface,
            borderColor: brand.border,
            borderRadius: 2,
            p: { sm: 2, xs: 1.75 },
          }}
        >
          <Stack
            direction={{ sm: 'row', xs: 'column' }}
            spacing={1.5}
            sx={{ alignItems: { sm: 'center', xs: 'flex-start' }, justifyContent: 'space-between' }}
          >
            <Stack spacing={0.5} sx={{ minWidth: 0 }}>
              <Typography component="span" color="text.secondary" variant="body2">
                {t('customBooking.referenceLabel')}
              </Typography>
              <Typography
                component="span"
                sx={{
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 650,
                  overflowWrap: 'anywhere',
                  userSelect: 'all',
                }}
              >
                {reference}
              </Typography>
            </Stack>
            <Button
              startIcon={<ContentCopyOutlined />}
              sx={{ flexShrink: 0, textTransform: 'none' }}
              variant="outlined"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(reference);
                  setCopyStatus('copied');
                } catch {
                  setCopyStatus('unavailable');
                }
              }}
            >
              {t(
                copyStatus === 'copied'
                  ? 'customBooking.referenceCopied'
                  : 'customBooking.copyReference',
              )}
            </Button>
          </Stack>
          {copyStatus === 'unavailable' && (
            <Typography component="div" color="text.secondary" variant="body2" sx={{ mt: 1 }}>
              {t('customBooking.copyReferenceManually')}
            </Typography>
          )}
        </Paper>

        {error && <Alert severity="error">{translateError(t, error)}</Alert>}
        <Button
          disabled={busy}
          onClick={onRetry}
          startIcon={<RefreshOutlined />}
          sx={{ alignSelf: { sm: 'flex-start', xs: 'stretch' } }}
          variant="contained"
        >
          {t(busy ? 'customBooking.checkingBooking' : 'customBooking.checkBookingAgain')}
        </Button>
        <Divider />
        <Stack spacing={1}>
          <Typography component="h3" sx={{ '&&': { fontSize: '1.15rem', fontWeight: 700 } }}>
            {t('customBooking.bookingCheckContactTitle')}
          </Typography>
          <Typography component="div" color="text.secondary" variant="body2">
            {t('customBooking.bookingCheckContactHelp')}
          </Typography>
          <Stack
            direction={{ sm: 'row', xs: 'column' }}
            spacing={1}
            sx={{ alignItems: { sm: 'center', xs: 'stretch' }, flexWrap: 'wrap' }}
            useFlexGap
          >
            <Button
              component="a"
              href={telephoneHref(phone)}
              startIcon={<PhoneOutlined />}
              sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
              variant="text"
            >
              {phone}
            </Button>
            <Button
              component="a"
              href={emailHref(email)}
              startIcon={<EmailOutlined />}
              sx={{
                justifyContent: 'flex-start',
                overflowWrap: 'anywhere',
                textAlign: 'left',
                textTransform: 'none',
              }}
              variant="text"
            >
              {email}
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </Box>
  );
};
