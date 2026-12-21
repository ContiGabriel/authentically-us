import { bookingInformationLimit } from '../../services/bookingService/limits';
import {
  bookingDetailsFieldsSx,
  bookingDetailsSx,
  bookingFieldSx,
} from '../../theme/bookingStyles';
import { brand } from '../../theme/tokens';
import { BookingPrivacyDialog } from './BookingPrivacyDialog';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import { useId, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

export const BookingContactFields = ({ busy }: { busy: boolean }) => {
  const { t } = useTranslation();
  const fieldId = useId();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  return (
    <>
      <Box component="fieldset" disabled={busy} sx={bookingDetailsSx}>
        <legend>{t('customBooking.yourDetails')}</legend>
        <Box sx={bookingDetailsFieldsSx}>
          <Box sx={bookingFieldSx}>
            <label htmlFor={`${fieldId}-first-name`}>{t('customBooking.firstName')}</label>
            <TextField
              autoComplete="given-name"
              id={`${fieldId}-first-name`}
              name="firstName"
              placeholder={t('customBooking.firstNamePlaceholder')}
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
              placeholder={t('customBooking.lastNamePlaceholder')}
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
              placeholder={t('contactForm.emailExample')}
              required
              slotProps={{ htmlInput: { maxLength: 254 } }}
              type="email"
            />
          </Box>
          <Box sx={bookingFieldSx}>
            <label htmlFor={`${fieldId}-phone`}>{t('customBooking.phone')}</label>
            <TextField
              autoComplete="tel"
              id={`${fieldId}-phone`}
              name="phone"
              placeholder={t('customBooking.phoneNumberPlaceholder')}
              required
              slotProps={{ htmlInput: { maxLength: 40, minLength: 7 } }}
              type="tel"
            />
          </Box>
          <Box
            sx={{ ...bookingFieldSx, '& label::after': { content: 'none' }, gridColumn: '1 / -1' }}
          >
            <label htmlFor={`${fieldId}-information`}>
              {t('customBooking.additionalInformation')}
            </label>
            <TextField
              id={`${fieldId}-information`}
              name="information"
              multiline
              minRows={3}
              maxRows={6}
              helperText={t('customBooking.additionalInformationHelp', {
                limit: bookingInformationLimit,
              })}
              slotProps={{ htmlInput: { maxLength: bookingInformationLimit } }}
            />
          </Box>
          <FormControlLabel
            control={
              <Checkbox
                disableRipple
                name="privacy"
                required
                sx={{
                  '&:hover': { bgcolor: brand.tint },
                  '&.Mui-focusVisible': { outline: `2px solid ${brand.focus}`, outlineOffset: 2 },
                  flexShrink: 0,
                }}
              />
            }
            label={
              <Trans
                components={{
                  privacy: (
                    <Link
                      component="button"
                      type="button"
                      sx={{ font: 'inherit', verticalAlign: 'baseline' }}
                      onClick={event => {
                        event.preventDefault();
                        event.stopPropagation();
                        setPrivacyOpen(true);
                      }}
                    />
                  ),
                }}
                i18nKey="customBooking.privacyConsent"
              />
            }
            sx={{
              '& .MuiFormControlLabel-asterisk': { color: brand.required },
              '& .MuiFormControlLabel-label': { lineHeight: 1.5 },
              alignItems: 'center',
              gridColumn: '1 / -1',
              justifySelf: 'start',
              m: 0,
              minHeight: '3rem',
            }}
          />
        </Box>
      </Box>
      <BookingPrivacyDialog open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </>
  );
};
