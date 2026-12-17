import { bookingFormSx, bookingSearchSx } from '../../theme/bookingStyles';
import { DatePickerField } from '../DatePickerField';
import { SelectField } from '../SelectField';
import East from '@mui/icons-material/East';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import { useTranslation } from 'react-i18next';
import type { BookingOptions } from '../../services/bookingService/interfaces';
import type { SubmitEvent } from 'react';

export const BookingSearchForm = ({
  bookingDay,
  busy,
  clearTimes,
  findTimes,
  options,
  setDay,
}: {
  bookingDay: string;
  busy: boolean;
  clearTimes: () => void;
  findTimes: (event: SubmitEvent<HTMLFormElement>) => void;
  options: BookingOptions;
  setDay: (day: string) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Box component="form" onSubmit={findTimes} sx={bookingFormSx}>
      <Box component="fieldset" disabled={busy} sx={bookingSearchSx}>
        <SelectField
          defaultValue={options.services[0].id}
          disabled={busy}
          label={t('customBooking.service')}
          name="service"
          onChange={clearTimes}
          required
        >
          {options.services.map(option => (
            <MenuItem key={option.id} value={option.id}>
              {t('customBooking.serviceDuration', {
                duration: option.duration,
                service: option.name,
              })}
            </MenuItem>
          ))}
        </SelectField>
        <SelectField
          defaultValue={options.practitioners[0].id}
          disabled={busy}
          label={t('customBooking.practitioner')}
          name="practitioner"
          onChange={clearTimes}
          required
        >
          {options.practitioners.map(option => (
            <MenuItem key={option.id} value={option.id}>
              {option.name}
            </MenuItem>
          ))}
        </SelectField>
        {options.locations.length > 1 && (
          <SelectField
            defaultValue={options.locations[0].id}
            disabled={busy}
            label={t('customBooking.location')}
            name="location"
            onChange={clearTimes}
            required
          >
            {options.locations.map(option => (
              <MenuItem key={option.id} value={option.id}>
                {option.name}
              </MenuItem>
            ))}
          </SelectField>
        )}
        <DatePickerField
          defaultDay={options.today}
          disabled={busy}
          label={t('customBooking.date')}
          minDay={options.today}
          onChange={value => {
            setDay(value);
            clearTimes();
          }}
        />
      </Box>
      <div>
        <Button disabled={busy || !bookingDay} endIcon={<East />} type="submit" variant="contained">
          {t('customBooking.findAvailableTimes')}
        </Button>
      </div>
    </Box>
  );
};
