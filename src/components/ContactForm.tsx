import { translateError } from '../i18n/translateError';
import { useSendContactMutation } from '../queries/contactQueries';
import { routePaths } from '../routes/routePaths';
import { brand } from '../theme/tokens';
import East from '@mui/icons-material/East';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { type SubmitEvent, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

const messageLimit = 3000;

export const ContactForm = () => {
  const { t } = useTranslation();
  const submissionRef = useRef<{ content: string; id: string } | null>(null);
  const sendContact = useSendContactMutation();
  const busy = sendContact.isPending;
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [messageLength, setMessageLength] = useState(0);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setSent(false);
    setError('');
    try {
      const fields = Object.fromEntries(new FormData(form));
      const content = JSON.stringify(fields);
      if (submissionRef.current?.content !== content)
        submissionRef.current = { content, id: crypto.randomUUID() };
      await sendContact.mutateAsync({
        ...fields,
        id: submissionRef.current.id,
      });
      form.reset();
      setMessageLength(0);
      submissionRef.current = null;
      setSent(true);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : t('contactForm.weCouldnTSendYourMessage'));
    }
  };

  const confirmation = (
    <Alert role="status" severity="success">
      {t('contactForm.thankYouYourMessageHasBeen')}
    </Alert>
  );
  const sendButton = (
    <Button
      disabled={busy}
      endIcon={<East />}
      sx={{ alignSelf: { sm: 'flex-start', xs: 'stretch' }, textTransform: 'none' }}
      type="submit"
      variant="contained"
    >
      {busy ? t('contactForm.sending') : t('contactForm.sendMessage')}
    </Button>
  );
  const form = (
    <Stack component="form" onSubmit={submit} spacing={2.25} sx={{ mt: 3 }}>
      <TextField
        autoComplete="name"
        disabled={busy}
        label={t('contactForm.name')}
        name="name"
        placeholder={t('contactForm.nameExample')}
        required
        slotProps={{ htmlInput: { maxLength: 100 }, inputLabel: { shrink: true } }}
      />
      <TextField
        autoComplete="email"
        disabled={busy}
        label={t('contactForm.emailAddress')}
        name="email"
        placeholder={t('contactForm.emailExample')}
        required
        slotProps={{ htmlInput: { maxLength: 254 }, inputLabel: { shrink: true } }}
        type="email"
      />
      <TextField
        disabled={busy}
        helperText={t('contactForm.messageCharacterCount', {
          limit: messageLimit,
          used: messageLength,
        })}
        label={t('contactForm.message')}
        multiline
        name="message"
        placeholder={t('contactForm.messageExample')}
        required
        rows={5}
        slotProps={{ htmlInput: { maxLength: messageLimit }, inputLabel: { shrink: true } }}
        onChange={event => setMessageLength(event.target.value.length)}
      />
      <label hidden>
        {t('contactForm.website')}
        <input autoComplete="off" name="website" tabIndex={-1} />
      </label>
      <Typography sx={{ color: brand.muted }} variant="body2">
        <Trans
          components={{ privacy: <Link to={routePaths.privacy} /> }}
          i18nKey="contactForm.privacyNotice"
        />
      </Typography>
      {sendButton}
      {sent && confirmation}
      {error && <Alert severity="error">{translateError(t, error)}</Alert>}
    </Stack>
  );

  return (
    <Paper
      aria-labelledby="contact-form-title"
      component="section"
      id="contact-form"
      sx={{
        bgcolor: brand.surface,
        borderColor: brand.border,
        borderRadius: 3,
        p: { sm: 4, xs: 2.5 },
      }}
      variant="outlined"
    >
      <Typography
        component="h2"
        id="contact-form-title"
        sx={{ fontSize: { sm: '1.85rem', xs: '1.55rem' }, fontWeight: 760, mb: 0.75 }}
      >
        {t('contactForm.sendAMessage')}
      </Typography>
      <Typography sx={{ color: brand.muted }}>{t('contactForm.tellUsHowWeCanHelp')}</Typography>
      {form}
    </Paper>
  );
};
