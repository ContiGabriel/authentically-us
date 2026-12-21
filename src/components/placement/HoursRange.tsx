import { recentRange } from './hours';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';
import type { ReportRange } from '../../services/practitionerPortal';
import 'dayjs/locale/en-gb';

const maxRangeDays = 366;
const fieldSx = {
  '& .MuiPickersInputBase-root, & .MuiPickersInputBase-sectionsContainer': { cursor: 'pointer' },
};

export const HoursRange = ({
  change,
  range,
}: {
  change: (range: ReportRange) => void;
  range: ReportRange;
}) => {
  const [from, setFrom] = useState<Dayjs | null>(() => dayjs(range.from));
  const [to, setTo] = useState<Dayjs | null>(() => dayjs(range.to));
  const [open, setOpen] = useState<'from' | 'to' | null>(null);
  const today = dayjs(recentRange().to);
  const fromDate = from?.isValid() ? from : undefined;
  const toDate = to?.isValid() ? to : undefined;
  const fromMaximum = toDate && toDate.isBefore(today, 'day') ? toDate : today;
  const toLimit = fromDate?.add(maxRangeDays, 'day');
  const toMaximum = toLimit && toLimit.isBefore(today, 'day') ? toLimit : today;
  const validRange =
    Boolean(fromDate && toDate) &&
    !toDate?.isBefore(fromDate, 'day') &&
    !toDate?.isAfter(today, 'day') &&
    (toDate?.diff(fromDate, 'day') ?? Infinity) <= maxRangeDays;

  return (
    <LocalizationProvider adapterLocale="en-gb" dateAdapter={AdapterDayjs}>
      <Stack
        component="form"
        direction={{ sm: 'row', xs: 'column' }}
        spacing={1.5}
        sx={{ alignItems: { sm: 'center' }, flexWrap: 'wrap' }}
        useFlexGap
        onSubmit={event => {
          event.preventDefault();
          if (!validRange || !fromDate || !toDate) return;
          change({ from: fromDate.format('YYYY-MM-DD'), to: toDate.format('YYYY-MM-DD') });
        }}
      >
        <DatePicker
          label="From"
          minDate={toDate?.subtract(maxRangeDays, 'day')}
          maxDate={fromMaximum}
          onChange={(value, context) => {
            if (!context.validationError && value) setFrom(value);
          }}
          onClose={() => setOpen(null)}
          onOpen={() => setOpen('from')}
          open={open === 'from'}
          slotProps={{
            field: { readOnly: true },
            textField: {
              onClick: () => setOpen('from'),
              required: true,
              sx: fieldSx,
            },
          }}
          value={from}
        />
        <DatePicker
          label="To"
          minDate={fromDate}
          maxDate={toMaximum}
          onChange={(value, context) => {
            if (!context.validationError && value) setTo(value);
          }}
          onClose={() => setOpen(null)}
          onOpen={() => setOpen('to')}
          open={open === 'to'}
          slotProps={{
            field: { readOnly: true },
            textField: {
              onClick: () => setOpen('to'),
              required: true,
              sx: fieldSx,
            },
          }}
          value={to}
        />
        <Button disabled={!validRange} type="submit" variant="outlined">
          Apply dates
        </Button>
      </Stack>
    </LocalizationProvider>
  );
};
