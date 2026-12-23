import { useAccessibilityPreferences } from '../../theme/AccessibilityPreferences';
import { brand } from '../../theme/tokens';
import { ColourThemePicker } from './ColourThemePicker';
import { DisplayPreferenceSwitch } from './DisplayPreferenceSwitch';
import AccessibilityNewOutlined from '@mui/icons-material/AccessibilityNewOutlined';
import Close from '@mui/icons-material/Close';
import FormatSize from '@mui/icons-material/FormatSize';
import MotionPhotosOffOutlined from '@mui/icons-material/MotionPhotosOffOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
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
  const { largerText, paused, setLargerText, setPaused, systemReduced } =
    useAccessibilityPreferences();
  const id = useId();
  return (
    <Dialog
      aria-describedby={`${id}-description`}
      aria-labelledby={id}
      fullWidth
      maxWidth="sm"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            backgroundImage: 'none',
            bgcolor: brand.surface,
            border: `1px solid ${brand.border}`,
            borderRadius: '1.5rem',
            m: { sm: 3, xs: 1.5 },
            maxHeight: 'calc(100dvh - 24px)',
            maxWidth: '35rem',
            width: 'calc(100% - 24px)',
          },
        },
      }}
    >
      <DialogTitle
        component="div"
        id={`${id}-header`}
        sx={{
          bgcolor: brand.tint,
          borderBottom: `1px solid ${brand.border}`,
          pb: 2.5,
          pt: 2.5,
          px: { sm: 3, xs: 2 },
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
          <Box
            sx={{
              bgcolor: brand.surface,
              border: `1px solid ${brand.border}`,
              borderRadius: 2,
              color: brand.teal,
              display: 'grid',
              flex: '0 0 auto',
              height: '2.75rem',
              placeItems: 'center',
              width: '2.75rem',
            }}
          >
            <AccessibilityNewOutlined />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              component="h2"
              id={id}
              sx={{
                color: brand.teal,
                fontSize: 'clamp(1.3rem, 3vw, 1.65rem)',
                fontWeight: 760,
                lineHeight: 1.15,
              }}
            >
              {t('displayPreferences.title')}
            </Typography>
            <Typography
              id={`${id}-description`}
              variant="body2"
              sx={{ color: brand.muted, lineHeight: 1.5, mt: 0.5 }}
            >
              {t('displayPreferences.description')}
            </Typography>
          </Box>
          <IconButton
            aria-label={t('displayPreferences.close')}
            onClick={onClose}
            size="small"
            sx={{ color: brand.teal, flexShrink: 0 }}
          >
            <Close />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ '&&': { p: { sm: 3, xs: 2 } } }}>
        <Stack spacing={3}>
          <ColourThemePicker />
          <Box>
            <Typography
              component="h3"
              sx={{ color: brand.teal, fontSize: '1rem', fontWeight: 750, mb: 1.25 }}
            >
              {t('displayPreferences.reading')}
            </Typography>
            <Stack spacing={1}>
              <DisplayPreferenceSwitch
                checked={largerText}
                description={t('displayPreferences.largerTextHelp')}
                icon={<FormatSize />}
                label={t('displayPreferences.largerText')}
                onChange={setLargerText}
              />
              <DisplayPreferenceSwitch
                checked={paused}
                description={t(
                  systemReduced
                    ? 'displayPreferences.systemReducedMotion'
                    : 'displayPreferences.pauseRotationHelp',
                )}
                disabled={systemReduced}
                icon={<MotionPhotosOffOutlined />}
                label={t('displayPreferences.pauseRotation')}
                onChange={setPaused}
              />
            </Stack>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{ borderTop: `1px solid ${brand.border}`, px: { sm: 3, xs: 2 }, py: 1.75 }}
      >
        <Typography variant="body2" sx={{ color: brand.muted, flex: 1, minWidth: 0 }}>
          {t('displayPreferences.appliedImmediately')}
        </Typography>
        <Button
          onClick={onClose}
          sx={{ minWidth: '6.5rem', textTransform: 'none' }}
          variant="contained"
        >
          {t('displayPreferences.done')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
