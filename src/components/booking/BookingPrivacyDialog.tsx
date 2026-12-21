import { Privacy } from '../../pages/Policies';
import { brand } from '../../theme/tokens';
import Close from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

export const BookingPrivacyDialog = ({ onClose, open }: { onClose: () => void; open: boolean; }) => {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <Dialog aria-labelledby={titleId} fullScreen open={open} onClose={onClose}>
      <DialogTitle
        id={titleId}
        sx={{
          alignItems: 'center',
          color: brand.teal,
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        {t('siteLayout.privacyPolicy')}
        <IconButton aria-label={t('customBooking.closePrivacyPolicy')} edge="end" onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ '& > :first-of-type': { mt: 1 }, maxWidth: '49rem', mx: 'auto', pb: 2 }}>
          <Privacy inDialog />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: { sm: 3, xs: 2 }, py: 1.5 }}>
        <Button onClick={onClose} variant="contained" type="button">
          {t('customBooking.returnToBooking')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
