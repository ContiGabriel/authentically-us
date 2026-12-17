import { consultationLink } from '../site.js';
import { BookingDemoPage } from '../theme/bookingStyles';
import { DetailActions, DetailCard } from '../theme/contentStyles';
import { brand } from '../theme/tokens';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { type SubmitEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

const dateParts = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Europe/London',
  year: 'numeric',
});

const sampleDays = () => {
  const [day, month, year] = dateParts.format(new Date()).split('/').map(Number);
  const days: Date[] = [];
  for (let offset = 1; days.length < 3; offset++) {
    const date = new Date(Date.UTC(year, month - 1, day + offset, 12));
    if (date.getUTCDay() % 6 !== 0) days.push(date);
  }
  return days;
};

export default function BookingDemo() {
  const { i18n, t } = useTranslation();
  const dayFormat = new Intl.DateTimeFormat(i18n.language, {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/London',
    weekday: 'long',
  });

  const [days] = useState(sampleDays);
  const [selected, setSelected] = useState<null | string>(null);
  const [step, setStep] = useState<'details' | 'done' | 'pick'>('pick');
  const [confirmed, setConfirmed] = useState<string[]>([]);

  const confirm = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    setConfirmed(previous => [...previous, selected]);
    setStep('done');
  };

  return (
    <BookingDemoPage>
      <h1>{t('siteLayout.bookADiscoveryCall')}</h1>
      <Box component="p" sx={{ '&&': { maxWidth: 'none', mt: '1.15rem' } }}>
        <strong>{t('bookingDemo.bookingPreview')}</strong>{' '}
        {' ' + t('bookingDemo.useSampleDetailsThisFormUses')}
      </Box>
      <Box
        sx={{
          '@media (max-width: 660px)': { gridTemplateColumns: '1fr' },
          alignItems: 'start',
          display: 'grid',
          gap: 'clamp(1.2rem, 4vw, 3rem)',
          gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
          maxWidth: '66rem',
          mt: '1.5rem',
        }}
      >
        <DetailCard>
          {step === 'pick' && (
            <>
              <h2>{t('bookingDemo.chooseATime')}</h2>
              <Box
                sx={{
                  '& fieldset': { border: 0, m: 0, minWidth: 0, p: 0 },
                  '& legend': { fontWeight: 700, mb: '.45rem' },
                  display: 'grid',
                  gap: '1rem',
                  mt: '1.2rem',
                }}
              >
                {days.map(day => (
                  <fieldset key={day.toISOString()}>
                    <legend>{dayFormat.format(day)}</legend>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {['10:00', '12:30', '15:00'].map(time => {
                        const slot = t('bookingDemo.dateTime', {
                          date: dayFormat.format(day),
                          time,
                        });
                        return (
                          <FormControlLabel
                            control={
                              <Radio
                                checked={selected === slot}
                                disabled={confirmed.includes(slot)}
                                name="slot"
                                onChange={() => setSelected(slot)}
                              />
                            }
                            key={slot}
                            label={time}
                          />
                        );
                      })}
                    </Box>
                  </fieldset>
                ))}
              </Box>
              <Button
                disabled={!selected}
                onClick={() => setStep('details')}
                type="button"
                variant="contained"
              >
                {t('bookingDemo.continue')}
              </Button>
            </>
          )}
          {step === 'details' && (
            <form onSubmit={confirm}>
              <h2>{t('bookingDemo.yourDetails')}</h2>
              <p>{selected}</p>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                <TextField
                  autoComplete="off"
                  fullWidth
                  label={t('bookingDemo.firstName')}
                  name="firstName"
                  required
                  slotProps={{ htmlInput: { maxLength: 80 } }}
                />
                <TextField
                  autoComplete="off"
                  fullWidth
                  label={t('bookingDemo.lastName')}
                  name="lastName"
                  required
                  slotProps={{ htmlInput: { maxLength: 80 } }}
                />
                <TextField
                  autoComplete="off"
                  fullWidth
                  label={t('bookingDemo.emailAddress')}
                  name="email"
                  required
                  slotProps={{ htmlInput: { maxLength: 254 } }}
                  type="email"
                />
              </Stack>
              <DetailActions>
                <Button type="submit" variant="contained">
                  {t('bookingDemo.confirmTestBooking')}
                </Button>
                <Button onClick={() => setStep('pick')} type="button" variant="outlined">
                  {t('bookingDemo.changeTime')}
                </Button>
              </DetailActions>
            </form>
          )}
          {step === 'done' && (
            <div role="status">
              <h2>{t('bookingDemo.testBookingComplete')}</h2>
              <p>{selected}</p>
              <p>{t('bookingDemo.yourDetailsStayedInThisPage')}</p>
              <Button
                onClick={() => {
                  setSelected(null);
                  setStep('pick');
                }}
                type="button"
                variant="outlined"
              >
                {t('bookingDemo.tryAnotherTime')}
              </Button>
            </div>
          )}
        </DetailCard>
        <Box component="aside" sx={{ '&& h2': { fontSize: '1.45rem' }, py: '1rem' }}>
          <h2>{t('bookingDemo.needARealAppointment')}</h2>
          <p>{t('bookingDemo.useTheAuthenticallyUsBookingPage')}</p>
          <Box
            component="a"
            href={consultationLink}
            sx={{
              '&:hover': { color: brand.linkHover },
              display: 'inline-block',
              fontWeight: 650,
              mt: '1rem',
              textUnderlineOffset: '.2em',
            }}
          >
            {t('bookingDemo.openOnlineBooking')}
          </Box>
        </Box>
      </Box>
    </BookingDemoPage>
  );
}
