import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import { CookiePreferencesContext, essentialOnly } from './CookiePreferencesContext';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ExternalContentChoices } from './CookiePreferencesContext';
import type { ReactNode } from 'react';

const storageKey = 'authentically-us-cookie-preferences-v1';
const allOptional: ExternalContentChoices = { maps: true, verification: true };

const readChoices = (): ExternalContentChoices | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (typeof saved?.maps === 'boolean' && typeof saved?.verification === 'boolean')
      return { maps: saved.maps, verification: saved.verification };
  } catch {
    // Storage may be unavailable. Optional content remains disabled.
  }
  return null;
};

export const CookiePreferencesProvider = ({
  children,
  showBanner = true,
}: {
  children: ReactNode;
  showBanner?: boolean;
}) => {
  const { t } = useTranslation();
  const [saved, setSaved] = useState(readChoices);
  const [draft, setDraft] = useState(essentialOnly);
  const [open, setOpen] = useState(false);
  const choices = saved ?? essentialOnly;

  const save = (next: ExternalContentChoices) => {
    setSaved(next);
    setOpen(false);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The explicit choice still applies for the current visit.
    }
  };
  const openSettings = () => {
    setDraft(choices);
    setOpen(true);
  };

  return (
    <CookiePreferencesContext
      value={{ allow: service => save({ ...choices, [service]: true }), choices, openSettings }}
    >
      {children}
      {showBanner && saved === null && !open && (
        <Paper
          aria-labelledby="cookie-preferences-heading"
          component="section"
          elevation={6}
          sx={{
            border: `1px solid ${brand.border}`,
            bottom: { sm: 20, xs: 8 },
            left: { sm: 'auto', xs: 8 },
            maxWidth: '34rem',
            p: { sm: 2.5, xs: 2 },
            position: 'fixed',
            right: { sm: 20, xs: 8 },
            zIndex: 1100,
          }}
        >
          <Stack spacing={1.5}>
            <Typography component="h2" id="cookie-preferences-heading" variant="h6">
              {t('cookiePreferences.title')}
            </Typography>
            <Typography variant="body2">{t('cookiePreferences.description')}</Typography>
            <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1}>
              <Button onClick={() => save(essentialOnly)} variant="outlined">
                {t('cookiePreferences.essentialOnly')}
              </Button>
              <Button onClick={() => save(allOptional)} variant="outlined">
                {t('cookiePreferences.allowOptional')}
              </Button>
              <Button onClick={openSettings}>{t('cookiePreferences.manage')}</Button>
            </Stack>
          </Stack>
        </Paper>
      )}
      <Dialog
        aria-labelledby="cookie-dialog-title"
        fullWidth
        maxWidth="sm"
        onClose={() => setOpen(false)}
        open={open}
      >
        <DialogTitle id="cookie-dialog-title">{t('cookiePreferences.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography>{t('cookiePreferences.essentialDescription')}</Typography>
            <Stack>
              <FormControlLabel
                control={
                  <Switch
                    checked={draft.maps}
                    onChange={event =>
                      setDraft(previous => ({ ...previous, maps: event.target.checked }))
                    }
                  />
                }
                label={t('cookiePreferences.maps')}
              />
              <Typography color="text.secondary" variant="body2">
                {t('cookiePreferences.mapsDescription')}
              </Typography>
            </Stack>
            <Stack>
              <FormControlLabel
                control={
                  <Switch
                    checked={draft.verification}
                    onChange={event =>
                      setDraft(previous => ({ ...previous, verification: event.target.checked }))
                    }
                  />
                }
                label={t('cookiePreferences.verification')}
              />
              <Typography color="text.secondary" variant="body2">
                {t('cookiePreferences.verificationDescription')}
              </Typography>
            </Stack>
            <Typography variant="body2">
              <Link onClick={() => setOpen(false)} to={routePaths.privacy}>
                {t('siteLayout.privacyPolicy')}
              </Link>
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => save(essentialOnly)}>
            {t('cookiePreferences.essentialOnly')}
          </Button>
          <Button onClick={() => save(draft)} variant="contained">
            {t('cookiePreferences.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </CookiePreferencesContext>
  );
};
