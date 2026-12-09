import { translateError } from '../i18n/translateError';
import { useNewsletterSignupMutation } from '../queries/newsletterQueries';
import { routePaths } from '../routes/routePaths';
import { ApiError } from '../services/apiClient';
import { brand } from '../theme/tokens';
import East from '@mui/icons-material/East';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { Trans, useTranslation } from 'react-i18next';
import type { SubmitEvent } from 'react';

export const NewsletterForm = () => {
  const { t } = useTranslation();
  const signup = useNewsletterSignupMutation();
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (signup.isPending) return;
    const fields = new FormData(event.currentTarget);
    signup.mutate({
      consent: fields.has('consent'),
      email: String(fields.get('email') ?? ''),
      name: String(fields.get('name') ?? ''),
      website: String(fields.get('website') ?? ''),
    });
  };

  return (
    <Paper sx={{ bgcolor: brand.surface, borderColor: brand.border, borderRadius: 3, minWidth: 0, p: { sm: 3, xs: 2 } }} variant="outlined">
      {signup.isSuccess ? (
        <Alert role="status" severity="success">{t('newsletter.success')}</Alert>
      ) : (
        <Stack component="form" onSubmit={submit} spacing={2}>
          <TextField autoComplete="name" disabled={signup.isPending} label={t('newsletter.name')} name="name"
            required slotProps={{ htmlInput: { maxLength: 100 } }} />
          <TextField autoComplete="email" disabled={signup.isPending} label={t('newsletter.email')} name="email"
            required slotProps={{ htmlInput: { maxLength: 254 } }} type="email" />
          <label hidden>
            {t('contactForm.website')}
            <input autoComplete="off" name="website" tabIndex={-1} />
          </label>
          <FormControlLabel control={<Checkbox name="consent" required />} disabled={signup.isPending}
            label={t('newsletter.consent')} sx={{ '& .MuiFormControlLabel-label': { pt: 1 }, alignItems: 'flex-start' }} />
          <Typography color="text.secondary" variant="body2">
            <Trans components={{ privacy: <Link to={routePaths.privacy} /> }} i18nKey="newsletter.privacy" />
          </Typography>
          {signup.error && (
            <Alert severity="error">
              {signup.error instanceof ApiError ? translateError(t, signup.error.message) : t('newsletter.error')}
            </Alert>
          )}
          <Button disabled={signup.isPending} endIcon={<East />}
            sx={{ alignSelf: { sm: 'flex-start', xs: 'stretch' }, textTransform: 'none' }} type="submit" variant="contained">
            {t(signup.isPending ? 'newsletter.submitting' : 'newsletter.submit')}
          </Button>
        </Stack>
      )}
    </Paper>
  );
};
