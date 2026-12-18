import { useBookingDatesQuery } from '../../queries/bookingQueries';
import { bookingFormSx, bookingSearchSx } from '../../theme/bookingStyles';
import { DatePickerField } from '../DatePickerField';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { BookingOptions } from '../../services/bookingService/interfaces';

export const BookingSearchForm = ({
  busy,
  options,
  setDay,
}: {
  busy: boolean;
  options: BookingOptions;
  setDay: (day: string) => void;
}) => {
  const { t } = useTranslation();
  const [month, setMonth] = useState(options.today.slice(0, 7));
  const availability = useBookingDatesQuery(month);
  const availableDays = availability.isError ? [] : (availability.data?.dates ?? []);
  return (
    <Box sx={bookingFormSx}>
      <Box sx={bookingSearchSx}>
        <DatePickerField
          availableDays={availableDays}
          disabled={busy}
          label={t('customBooking.date')}
          loading={availability.isPending}
          maxDay={options.lastDay}
          minDay={options.today}
          onChange={setDay}
          onMonthChange={setMonth}
        />
      </Box>
      {availability.isError ? (
        <Alert
          severity="error"
          action={
            <Button onClick={() => void availability.refetch()}>
              {t('customBooking.pleaseTryAgain')}
            </Button>
          }
        >
          {t('customBooking.datesUnavailable')}
        </Alert>
      ) : (
        <Typography color="text.secondary" variant="body2">
          {availability.isPending
            ? t('customBooking.loadingDates')
            : availableDays.length
              ? t('customBooking.availableDatesOnly')
              : t('customBooking.noDatesThisMonth')}
        </Typography>
      )}
    </Box>
  );
};
