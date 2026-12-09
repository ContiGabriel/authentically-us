import { bookingControlLabelSx } from '../theme/bookingStyles';
import Box from '@mui/material/Box';
import FormLabel from '@mui/material/FormLabel';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { type Dayjs } from 'dayjs';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import 'dayjs/locale/en-gb';
import type { DateValidationError, PickerChangeHandlerContext } from '@mui/x-date-pickers/models';

const londonDay = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'short',
  timeZone: 'Europe/London',
});

type DatePickerFieldProps = {
  defaultDay?: string;
  disabled?: boolean;
  label: string;
  minDay?: string;
  onChange: (day: string) => void;
};

export const DatePickerField = ({
  defaultDay,
  disabled,
  label,
  minDay = londonDay.format(),
  onChange,
}: DatePickerFieldProps) => {
  const { i18n, t } = useTranslation();

  const labelId = useId();
  const [date, setDate] = useState<Dayjs | null>(() => (defaultDay ? dayjs(defaultDay) : null));
  const [error, setError] = useState('');

  return (
    <LocalizationProvider adapterLocale={i18n.language.toLowerCase()} dateAdapter={AdapterDayjs}>
      <Box sx={{ display: 'grid', gap: '.3rem', minWidth: 0 }}>
        <FormLabel component="span" id={labelId} sx={bookingControlLabelSx}>
          {label}
        </FormLabel>
        <DatePicker
          disabled={disabled}
          format="L"
          minDate={dayjs(minDay)}
          onChange={(
            value: Dayjs | null,
            context: PickerChangeHandlerContext<DateValidationError>,
          ) => {
            setDate(value);
            onChange(context.validationError || !value ? '' : value.format('YYYY-MM-DD'));
          }}
          onError={(issue: DateValidationError) =>
            setError(
              issue === 'minDate'
                ? t('datePickerField.chooseTodayOrALaterDate')
                : issue
                  ? t('datePickerField.enterAValidDate')
                  : '',
            )
          }
          slotProps={{
            textField: {
              fullWidth: true,
              helperText: error,
              required: true,
              slotProps: { input: { 'aria-labelledby': labelId } },
            },
          }}
          value={date}
        />
      </Box>
    </LocalizationProvider>
  );
};
