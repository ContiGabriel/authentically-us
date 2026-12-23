import { manualWorkActivities, type ManualWorkActivity } from '../../services/manualWorkHours';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';
import { useState } from 'react';
import 'dayjs/locale/en-gb';

const ukDay = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'Europe/London' });
export const todayWorkDate = () => ukDay.format();
export const ManualWorkFields = ({
  activity,
  changeActivity,
  changeDate,
  date,
  disabled,
}: {
  activity: ManualWorkActivity;
  changeActivity: (activity: ManualWorkActivity) => void;
  changeDate: (date: string) => void;
  date: string;
  disabled: boolean;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1.5}>
      <LocalizationProvider adapterLocale="en-gb" dateAdapter={AdapterDayjs}>
        <DatePicker
          label="Work date"
          value={date ? dayjs(date) : null}
          minDate={dayjs('1970-01-01')}
          maxDate={dayjs(todayWorkDate())}
          disabled={disabled}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          onChange={(value, context) => {
            if (value?.isValid() && !context.validationError)
              changeDate(value.format('YYYY-MM-DD'));
          }}
          slotProps={{
            field: { readOnly: true },
            textField: { fullWidth: true, onClick: () => setOpen(true), required: true },
          }}
        />
      </LocalizationProvider>
      <TextField
        fullWidth
        select
        label="Activity"
        value={activity}
        disabled={disabled}
        onChange={event => changeActivity(event.target.value as ManualWorkActivity)}
      >
        {manualWorkActivities.map(option => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
};
