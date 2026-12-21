import { bookingControlLabelSx } from '../theme/bookingStyles';
import Box from '@mui/material/Box';
import FormLabel from '@mui/material/FormLabel';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DayCalendarSkeleton } from '@mui/x-date-pickers/DayCalendarSkeleton';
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
  availableDays?: readonly string[];
  defaultDay?: string;
  disabled?: boolean;
  label: string;
  loading?: boolean;
  maxDay?: string;
  minDay?: string;
  onChange: (day: string) => void;
  onMonthChange?: (month: string) => void;
};

export const DatePickerField = ({
  availableDays,
  defaultDay,
  disabled,
  label,
  loading,
  maxDay,
  minDay = londonDay.format(),
  onChange,
  onMonthChange,
}: DatePickerFieldProps) => {
  const { i18n, t } = useTranslation();

  const labelId = useId();
  const [date, setDate] = useState<Dayjs | null>(() => (defaultDay ? dayjs(defaultDay) : null));
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  return (
    <LocalizationProvider adapterLocale={i18n.language.toLowerCase()} dateAdapter={AdapterDayjs}>
      <Box sx={{ display: 'grid', gap: '.3rem', minWidth: 0 }}>
        <FormLabel component="span" id={labelId} sx={bookingControlLabelSx}>
          {label}
        </FormLabel>
        <DatePicker
          disabled={disabled}
          format="L"
          loading={loading}
          maxDate={maxDay ? dayjs(maxDay) : undefined}
          minDate={dayjs(minDay)}
          referenceDate={dayjs(minDay)}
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
                : issue === 'shouldDisableDate'
                  ? t('datePickerField.chooseAvailableDate')
                  : issue
                    ? t('datePickerField.enterAValidDate')
                    : '',
            )
          }
          onMonthChange={value => onMonthChange?.(value.format('YYYY-MM'))}
          onClose={() => setOpen(false)}
          onOpen={() => setOpen(true)}
          open={open && !disabled}
          renderLoading={() => <DayCalendarSkeleton />}
          shouldDisableDate={
            availableDays ? value => !availableDays.includes(value.format('YYYY-MM-DD')) : undefined
          }
          slotProps={{
            field: { readOnly: true },
            textField: {
              fullWidth: true,
              helperText: error,
              onClick: () => {
                if (!disabled) setOpen(true);
              },
              required: true,
              slotProps: { input: { 'aria-labelledby': labelId } },
              sx: {
                '& .MuiPickersInputBase-root:not(.Mui-disabled), & .MuiPickersInputBase-root:not(.Mui-disabled) .MuiPickersInputBase-sectionsContainer':
                  {
                    cursor: 'pointer',
                  },
                ...(!date && {
                  '& .MuiPickersInputBase-sectionsContainer': {
                    '&::before': {
                      color: 'text.secondary',
                      content: `"${t('datePickerField.pleaseSelectADate')}"`,
                      left: 0,
                      pointerEvents: 'none',
                      position: 'absolute',
                      whiteSpace: 'nowrap',
                    },
                    '& > *': { visibility: 'hidden' },
                    position: 'relative',
                  },
                }),
              },
            },
          }}
          value={date}
        />
      </Box>
    </LocalizationProvider>
  );
};
