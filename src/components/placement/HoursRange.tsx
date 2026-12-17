import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';
import type { ReportRange } from '../../services/practitionerPortal';
import 'dayjs/locale/en-gb';

export const HoursRange = ({
  change,
  range,
}: {
  change: (range: ReportRange) => void;
  range: ReportRange;
}) => {
  const [from, setFrom] = useState<Dayjs | null>(() => dayjs(range.from));
  const [to, setTo] = useState<Dayjs | null>(() => dayjs(range.to));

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
          if (!from?.isValid() || !to?.isValid() || to.isBefore(from, 'day')) return;
          change({ from: from.format('YYYY-MM-DD'), to: to.format('YYYY-MM-DD') });
        }}
      >
        <DatePicker
          label="From"
          onChange={setFrom}
          slotProps={{ textField: { required: true } }}
          value={from}
        />
        <DatePicker
          label="To"
          minDate={from?.isValid() ? from : undefined}
          onChange={setTo}
          slotProps={{
            textField: {
              helperText:
                from?.isValid() && to?.isBefore(from, 'day')
                  ? 'Choose a date on or after From.'
                  : undefined,
              required: true,
            },
          }}
          value={to}
        />
        <Button type="submit" variant="outlined">
          Apply dates
        </Button>
      </Stack>
    </LocalizationProvider>
  );
};
