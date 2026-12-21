import { useAccessibilityPreferences } from '../../theme/AccessibilityPreferences';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import { useColorScheme } from '@mui/material/styles';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

export const DisplayPreferencesDialog = ({
  onClose,
  open,
}: {
  onClose: () => void;
  open: boolean;
}) => {
  const { t } = useTranslation();
  const { mode, setMode } = useColorScheme();
  const { largerText, paused, setLargerText, setPaused, systemReduced } =
    useAccessibilityPreferences();
  const id = useId();
  return (
    <Dialog aria-labelledby={id} fullWidth maxWidth="xs" open={open} onClose={onClose}>
      <DialogTitle id={id}>{t('displayPreferences.title')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <FormControl>
            <FormLabel id={`${id}-theme`}>{t('displayPreferences.theme')}</FormLabel>
            <RadioGroup
              aria-labelledby={`${id}-theme`}
              value={mode ?? 'light'}
              onChange={(_, value) => setMode(value as 'light' | 'dark' | 'system')}
            >
              <FormControlLabel
                value="light"
                control={<Radio />}
                label={t('displayPreferences.light')}
              />
              <FormControlLabel
                value="dark"
                control={<Radio />}
                label={t('displayPreferences.dark')}
              />
              <FormControlLabel
                value="system"
                control={<Radio />}
                label={t('displayPreferences.system')}
              />
            </RadioGroup>
          </FormControl>
          <FormControlLabel
            control={
              <Checkbox
                checked={largerText}
                onChange={event => setLargerText(event.target.checked)}
              />
            }
            label={t('displayPreferences.largerText')}
          />
          <FormControl>
            <FormControlLabel
              control={
                <Checkbox
                  checked={paused}
                  disabled={systemReduced}
                  onChange={event => setPaused(event.target.checked)}
                  slotProps={{ input: { 'aria-describedby': `${id}-motion-help` } }}
                />
              }
              label={t('displayPreferences.pauseRotation')}
            />
            <FormHelperText id={`${id}-motion-help`}>
              {t(
                systemReduced
                  ? 'displayPreferences.systemReducedMotion'
                  : 'displayPreferences.pauseRotationHelp',
              )}
            </FormHelperText>
          </FormControl>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained">
          {t('displayPreferences.done')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
