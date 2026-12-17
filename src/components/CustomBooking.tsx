import { translateError } from '../i18n/translateError';
import {
  useBookingOptionsQuery,
  useConfirmBookingMutation,
  useFindBookingTimes,
} from '../queries/bookingQueries';
import { accountAlertSx, accountCardSx, accountIconSx } from '../theme/accountStyles';
import {
  bookingBodySx,
  bookingConfirmSx,
  bookingHeaderSx,
  bookingReviewSx,
  bookingSlotsSx,
  bookingSlotSx,
  customBookingSx,
} from '../theme/bookingStyles';
import { brand } from '../theme/tokens';
import { BookingContactFields } from './booking/BookingContactFields';
import { BookingSearchForm } from './booking/BookingSearchForm';
import { ClinikoBookingFrame } from './ClinikoBookingFrame';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import East from '@mui/icons-material/East';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Radio from '@mui/material/Radio';
import { type SubmitEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { BookingMode, BookingSelection } from '../services/bookingService/interfaces';

const london = { timeZone: 'Europe/London' };

type CustomBookingProps = {
  fallbackUrl?: string;
  mode: BookingMode;
};

export const CustomBooking = ({ fallbackUrl, mode }: CustomBookingProps) => {
  const { i18n, t } = useTranslation();

  const date = new Intl.DateTimeFormat(i18n.language, { ...london, dateStyle: 'full' });
  const time = new Intl.DateTimeFormat(i18n.language, { ...london, timeStyle: 'short' });

  const needsDetails = mode === 'initial';
  const { data: options, error: optionsError, isPending: loading } = useBookingOptionsQuery(mode);
  const findBookingTimes = useFindBookingTimes();
  const confirmBooking = useConfirmBookingMutation();
  const [day, setDay] = useState<string>();
  const bookingDay = day ?? options?.today ?? '';
  const [findingTimes, setFindingTimes] = useState(false);
  const busy = findingTimes || confirmBooking.isPending;
  const [actionError, setActionError] = useState('');
  const error = actionError || optionsError?.message;
  const [selection, setSelection] = useState<BookingSelection | null>(null);
  const [slots, setSlots] = useState<null | string[]>(null);
  const [start, setStart] = useState('');
  const [confirmed, setConfirmed] = useState('');
  const submissionRef = useRef<{ content: string; id: string } | null>(null);

  const clearTimes = () => {
    setSlots(null);
    setStart('');
    setActionError('');
  };

  const findTimes = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!bookingDay || busy) return;
    const form = new FormData(event.currentTarget);
    const values: BookingSelection = {
      day: bookingDay,
      location:
        options?.locations.length === 1
          ? options.locations[0].id
          : String(form.get('location') ?? ''),
      mode,
      practitioner: String(form.get('practitioner') ?? ''),
      service: String(form.get('service') ?? ''),
    };
    clearTimes();
    setFindingTimes(true);
    try {
      const data = await findBookingTimes(values);
      setSelection(values);
      setSlots(data.slots);
    } catch (issue) {
      setActionError(issue instanceof Error ? issue.message : t('customBooking.pleaseTryAgain'));
    } finally {
      setFindingTimes(false);
    }
  };

  const confirm = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selection || !start || busy) return;
    const details = needsDetails ? Object.fromEntries(new FormData(event.currentTarget)) : {};
    const body = { ...selection, ...details, mode, privacy: details.privacy === 'on', start };
    const content = JSON.stringify(body);
    setActionError('');
    try {
      if (submissionRef.current?.content !== content)
        submissionRef.current = { content, id: crypto.randomUUID() };
      const data = await confirmBooking.mutateAsync({
        ...body,
        requestId: submissionRef.current.id,
      });
      setConfirmed(data.start);
    } catch (issue) {
      setActionError(
        issue instanceof Error
          ? issue.message
          : t('customBooking.pleaseCheckWithThePracticeBefore'),
      );
    }
  };

  const fallback = fallbackUrl && (
    <Box
      component="a"
      href={fallbackUrl}
      rel="noopener noreferrer"
      sx={{
        '&:hover': { color: brand.action },
        color: brand.teal,
        display: 'inline-block',
        fontWeight: 700,
        mt: '1rem',
        textDecoration: 'underline',
      }}
      target="_blank"
    >
      {t('customBooking.openClinikoOnlineBooking')}
    </Box>
  );
  const ready =
    options &&
    options.services.length > 0 &&
    options.practitioners.length > 0 &&
    options.locations.length > 0;
  const title =
    mode === 'initial' ? t('customBooking.findAConsultation') : t('customBooking.findAFollowUp');
  const showEmbeddedFallback = !loading && !ready && Boolean(fallbackUrl);
  const selectedService = options?.services.find(item => item.id === selection?.service);

  if (confirmed)
    return (
      <Box component="section" role="status" sx={{ ...accountCardSx, ...customBookingSx }}>
        <Box component="span" sx={accountIconSx}>
          <CheckCircleOutlined />
        </Box>
        <h2>{t('customBooking.appointmentBooked')}</h2>
        <p>
          {t('customBooking.confirmedDateTime', {
            date: date.format(new Date(confirmed)),
            time: time.format(new Date(confirmed)),
          })}
        </p>
      </Box>
    );

  return (
    <Box
      aria-label={
        mode === 'initial'
          ? t('customBooking.consultationBooking')
          : t('customBooking.followUpBooking')
      }
      component="section"
      sx={{ ...accountCardSx, ...customBookingSx }}
    >
      <Box component="header" sx={bookingHeaderSx}>
        <Box component="span" sx={{ ...accountIconSx, background: brand.bookingAccountIcon }}>
          <CalendarMonthOutlined aria-hidden="true" />
        </Box>
        <h2>{title}</h2>
      </Box>
      <Box sx={bookingBodySx}>
        {loading && <p role="status">{t('customBooking.loadingBookingOptions')}</p>}
        {ready && (
          <BookingSearchForm
            bookingDay={bookingDay}
            busy={busy}
            clearTimes={clearTimes}
            findTimes={findTimes}
            options={options}
            setDay={setDay}
          />
        )}
        {slots &&
          (slots.length ? (
            <Box component="form" onSubmit={confirm} sx={bookingConfirmSx}>
              <Box component="fieldset" disabled={busy} sx={bookingSlotsSx}>
                <legend>
                  {t('customBooking.chooseATime')}{' '}
                  <span>{selection && date.format(new Date(selection.day + 'T12:00:00Z'))}</span>
                </legend>
                {slots.map(slot => {
                  const label = time.format(new Date(slot));
                  return (
                    <Radio
                      checked={start === slot}
                      checkedIcon={<span>{label}</span>}
                      disabled={busy}
                      icon={<span>{label}</span>}
                      key={slot}
                      name="slot"
                      onChange={() => setStart(slot)}
                      slotProps={{ input: { 'aria-label': label, required: true } }}
                      sx={bookingSlotSx}
                      value={slot}
                    />
                  );
                })}
              </Box>
              {start && (
                <>
                  {needsDetails && <BookingContactFields busy={busy} />}
                  <Box sx={bookingReviewSx}>
                    <div>
                      <strong>
                        {t('customBooking.appointmentWithPractitioner', {
                          practitioner: options?.practitioners.find(
                            item => item.id === selection?.practitioner,
                          )?.name,
                          service: selectedService?.name,
                        })}
                      </strong>
                      <p>
                        {t('customBooking.appointmentDateTime', {
                          date: date.format(new Date(start)),
                          time: time.format(new Date(start)),
                        })}
                      </p>
                    </div>
                    <Button disabled={busy} endIcon={<East />} type="submit" variant="contained">
                      {t('customBooking.confirmBooking')}
                    </Button>
                  </Box>
                </>
              )}
            </Box>
          ) : (
            <p role="status">{t('customBooking.noTimesAvailableForThisSelection')}</p>
          ))}
        {busy && <p role="status">{t('customBooking.pleaseWait')}</p>}
        {error && !showEmbeddedFallback && (
          <Box component="p" role="alert" sx={accountAlertSx}>
            {translateError(t, error)}
          </Box>
        )}
        {showEmbeddedFallback && fallbackUrl && (
          <ClinikoBookingFrame title={title} url={fallbackUrl} />
        )}
        {fallback && (
          <Box component="p" sx={{ mt: '1rem' }}>
            {fallback}
          </Box>
        )}
        {!loading && !ready && !fallback && (
          <p>
            {t('customBooking.call') + ' '} <a href="tel:+441905982958">01905 982958</a>{' '}
            {' ' + t('customBooking.orEmail') + ' '}{' '}
            <a href="mailto:admin@authenticallyus.org">admin@authenticallyus.org</a>{' '}
            {' ' + t('customBooking.toBook')}
          </p>
        )}
      </Box>
    </Box>
  );
};
