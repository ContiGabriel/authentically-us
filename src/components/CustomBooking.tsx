import { translateError } from '../i18n/translateError';
import {
  useBookingOptionsQuery,
  useConfirmBookingMutation,
  useBookingTimesQuery,
} from '../queries/bookingQueries';
import { useBusinessDetails } from '../queries/businessQueries';
import { ApiError } from '../services/apiClient';
import { emailHref, telephoneHref } from '../services/businessDetails';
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
import { BookingNeedsChecking } from './booking/BookingNeedsChecking';
import { BookingSearchForm } from './booking/BookingSearchForm';
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import East from '@mui/icons-material/East';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Radio from '@mui/material/Radio';
import { type SubmitEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  BookingConfirmation,
  BookingMode,
  BookingSelection,
} from '../services/bookingService/interfaces';
import type { BookingReceiptDetails } from './booking/BookingReceipt';

const london = { timeZone: 'Europe/London' };

type CustomBookingProps = {
  mode: BookingMode;
  onBooked: (receipt: BookingReceiptDetails) => void;
};

export const CustomBooking = ({ mode, onBooked }: CustomBookingProps) => {
  const { i18n, t } = useTranslation();
  const practiceContact = useBusinessDetails();

  const date = new Intl.DateTimeFormat(i18n.language, { ...london, dateStyle: 'full' });
  const time = new Intl.DateTimeFormat(i18n.language, { ...london, timeStyle: 'short' });

  const needsDetails = mode === 'initial';
  const { data: options, error: optionsError, isPending: loading } = useBookingOptionsQuery(mode);
  const confirmBooking = useConfirmBookingMutation();
  const [day, setDay] = useState<string>();
  const bookingDay = day ?? '';
  const [actionError, setActionError] = useState('');
  const selection: BookingSelection | null =
    bookingDay && options?.locations[0] && options.practitioners[0] && options.services[0]
      ? {
          day: bookingDay,
          location: options.locations[0].id,
          mode,
          practitioner: options.practitioners[0].id,
          service: options.services[0].id,
        }
      : null;
  const times = useBookingTimesQuery(selection);
  const slots = times.isError ? null : (times.data?.slots ?? null);
  const [completed, setCompleted] = useState(false);
  const findingTimes = Boolean(selection) && times.isFetching;
  const busy = findingTimes || confirmBooking.isPending || completed;
  const error = actionError || times.error?.message || optionsError?.message;
  const [start, setStart] = useState('');
  const [uncertain, setUncertain] = useState<BookingConfirmation | null>(null);
  const [replacement, setReplacement] = useState<BookingConfirmation | null>(null);
  const submissionRef = useRef<{ content: string; id: string } | null>(null);
  const submittingRef = useRef(false);

  const chooseDay = (value: string) => {
    setDay(value);
    setStart('');
    setActionError('');
    setReplacement(null);
  };

  const sendBooking = async (body: BookingConfirmation) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setActionError('');
    try {
      const data = await confirmBooking.mutateAsync(body);
      const receipt = {
        duration: options?.services[0]?.duration ?? 15,
        reference: data.reference,
        replacementNeedsAttention: data.replacementNeedsAttention,
        rescheduled: data.rescheduled,
        start: data.start,
        submitted: body,
      };
      setUncertain(null);
      setReplacement(null);
      submissionRef.current = null;
      setCompleted(true);
      onBooked(receipt);
    } catch (issue) {
      if (
        issue instanceof ApiError &&
        ['existing_discovery_booking', 'multiple_existing_discovery_bookings'].includes(
          issue.code ?? '',
        )
      ) {
        setReplacement({
          ...body,
          replaceAllExisting: issue.code === 'multiple_existing_discovery_bookings',
          replaceExisting: true,
          requestId: crypto.randomUUID(),
        });
        return;
      }
      if (issue instanceof ApiError && issue.code === 'existing_discovery_booking_changed')
        setReplacement(null);
      if (
        !(issue instanceof ApiError) ||
        (issue.status >= 500 && issue.code !== 'booking_patient_unavailable')
      )
        setUncertain(body);
      setActionError(
        issue instanceof ApiError
          ? issue.code === 'booking_needs_review'
            ? ''
            : issue.message
          : t('customBooking.bookingCheckConnectionError'),
      );
      if (
        issue instanceof ApiError &&
        issue.status === 409 &&
        issue.message.includes('no longer available')
      ) {
        setStart('');
        setReplacement(null);
        void times.refetch();
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const confirm = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selection || !start || !slots?.includes(start) || busy || replacement) return;
    const formData = new FormData(event.currentTarget);
    const details = needsDetails ? Object.fromEntries(formData) : {};
    const phone = String(formData.get('phone') ?? '').trim();
    const phoneDigits = phone.replace(/\D/g, '');
    if (
      needsDetails &&
      (!/^[+\d\s().-]{7,40}$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15)
    ) {
      setActionError(t('customBooking.phoneNumberLengthError'));
      return;
    }
    const body = { ...selection, ...details, mode, privacy: details.privacy === 'on', start };
    const content = JSON.stringify(body);
    if (submissionRef.current?.content !== content)
      submissionRef.current = { content, id: crypto.randomUUID() };
    await sendBooking({ ...body, requestId: submissionRef.current.id });
  };

  const ready =
    options &&
    options.services.length > 0 &&
    options.practitioners.length > 0 &&
    options.locations.length > 0;
  const title =
    mode === 'initial' ? t('customBooking.findAConsultation') : t('customBooking.findAFollowUp');
  const selectedService = options?.services.find(item => item.id === selection?.service);

  if (uncertain)
    return (
      <BookingNeedsChecking
        busy={busy}
        email={practiceContact.email}
        error={actionError}
        onRetry={() => void sendBooking(uncertain)}
        phone={practiceContact.phone}
        reference={uncertain.requestId}
      />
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
        {ready && (
          <Chip
            icon={<AccessTimeOutlined />}
            label={t('customBooking.discoveryDuration', { duration: options.services[0].duration })}
            sx={{ bgcolor: brand.surface, color: brand.teal, ml: { sm: 'auto' } }}
          />
        )}
      </Box>
      <Box sx={bookingBodySx}>
        {loading && <p role="status">{t('customBooking.loadingBookingOptions')}</p>}
        {ready && (
          <>
            <Box component="p" sx={{ color: 'text.secondary', mb: 2, mt: 0 }}>
              {t('customBooking.discoveryDetails')}
            </Box>
            <BookingSearchForm
              busy={confirmBooking.isPending || completed}
              options={options}
              setDay={chooseDay}
            />
          </>
        )}
        {slots &&
          (slots.length ? (
            <Box component="form" onSubmit={confirm} sx={bookingConfirmSx}>
              <Box component="fieldset" disabled={busy || Boolean(replacement)} sx={bookingSlotsSx}>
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
              {start && slots.includes(start) && (
                <>
                  {needsDetails && <BookingContactFields busy={busy || Boolean(replacement)} />}
                  <Box sx={bookingReviewSx}>
                    <div>
                      <strong>{selectedService?.name}</strong>
                      <p>
                        {t('customBooking.appointmentDateTime', {
                          date: date.format(new Date(start)),
                          time: time.format(new Date(start)),
                        })}
                      </p>
                    </div>
                    <Button
                      disabled={busy || Boolean(replacement)}
                      endIcon={<East />}
                      type="submit"
                      variant="contained"
                    >
                      {t('customBooking.confirmBooking')}
                    </Button>
                  </Box>
                  {replacement && (
                    <Alert severity="warning">
                      <Box>
                        {t(
                          replacement.replaceAllExisting
                            ? 'customBooking.multipleExistingDiscoveryBookings'
                            : 'customBooking.existingDiscoveryBooking',
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                        <Button
                          disabled={busy}
                          onClick={() => void sendBooking(replacement)}
                          type="button"
                          variant="contained"
                        >
                          {t(
                            replacement.replaceAllExisting
                              ? 'customBooking.replaceAllExistingBookings'
                              : 'customBooking.replaceExistingBooking',
                          )}
                        </Button>
                        <Button
                          disabled={busy}
                          onClick={() => {
                            setReplacement(null);
                            setActionError('');
                            setStart('');
                          }}
                          type="button"
                        >
                          {t(
                            replacement.replaceAllExisting
                              ? 'customBooking.keepExistingBookings'
                              : 'customBooking.keepExistingBooking',
                          )}
                        </Button>
                      </Box>
                    </Alert>
                  )}
                </>
              )}
            </Box>
          ) : (
            <p role="status">{t('customBooking.noTimesAvailableForThisSelection')}</p>
          ))}
        {busy && <p role="status">{t('customBooking.pleaseWait')}</p>}
        {error && (
          <Box component="p" role="alert" sx={accountAlertSx}>
            {translateError(t, error)}
          </Box>
        )}
        {times.isError && selection && (
          <Button onClick={() => void times.refetch()}>{t('customBooking.pleaseTryAgain')}</Button>
        )}
        {!loading && !ready && (
          <p>
            {t('customBooking.call') + ' '}{' '}
            <a href={telephoneHref(practiceContact.phone)}>{practiceContact.phone}</a>{' '}
            {' ' + t('customBooking.orEmail') + ' '}{' '}
            <a href={emailHref(practiceContact.email)}>{practiceContact.email}</a>{' '}
            {' ' + t('customBooking.toBook')}
          </p>
        )}
      </Box>
    </Box>
  );
};
