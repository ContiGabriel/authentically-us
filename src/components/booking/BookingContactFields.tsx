import { routePaths } from '../../routes/routePaths';
import {
  bookingDetailsFieldsSx,
  bookingDetailsSx,
  bookingFieldSx,
} from '../../theme/bookingStyles';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import TextField from '@mui/material/TextField';
import { Link } from '@tanstack/react-router';
import { useId } from 'react';
import { Trans, useTranslation } from 'react-i18next';

export const BookingContactFields = ({ busy }: { busy: boolean }) => {
  const { t } = useTranslation();
  const fieldId = useId();
  return (
    <Box component="fieldset" disabled={busy} sx={bookingDetailsSx}>
      <legend>{t('customBooking.yourDetails')}</legend>
      <Box sx={bookingDetailsFieldsSx}>
        <Box sx={bookingFieldSx}>
          <label htmlFor={`${fieldId}-first-name`}>{t('customBooking.firstName')}</label>
          <TextField
            autoComplete="given-name"
            id={`${fieldId}-first-name`}
            name="firstName"
            required
            slotProps={{ htmlInput: { maxLength: 50 } }}
          />
        </Box>
        <Box sx={bookingFieldSx}>
          <label htmlFor={`${fieldId}-last-name`}>{t('customBooking.lastName')}</label>
          <TextField
            autoComplete="family-name"
            id={`${fieldId}-last-name`}
            name="lastName"
            required
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />
        </Box>
        <Box sx={bookingFieldSx}>
          <label htmlFor={`${fieldId}-email`}>{t('customBooking.emailAddress')}</label>
          <TextField
            autoComplete="email"
            id={`${fieldId}-email`}
            name="email"
            required
            slotProps={{ htmlInput: { maxLength: 254 } }}
            type="email"
          />
        </Box>
        <FormControlLabel
          control={<Checkbox name="privacy" required />}
          label={
            <Trans
              components={{
                privacy: <Link target="_blank" to={routePaths.privacy} />,
              }}
              i18nKey="customBooking.privacyConsent"
            />
          }
          sx={{
            '& .MuiCheckbox-root': { paddingInlineStart: 0 },
            alignSelf: 'end',
            m: 0,
            minHeight: '3rem',
          }}
        />
      </Box>
    </Box>
  );
};
