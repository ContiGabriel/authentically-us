import { telephoneHref } from '../../services/businessDetails';
import { discoveryCalls, type DiscoveryCall } from '../../services/discoveryCalls';
import { brand } from '../../theme/tokens';
import Close from '@mui/icons-material/Close';
import NotesOutlined from '@mui/icons-material/NotesOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { useId } from 'react';

export const DiscoveryCallDetails = ({
  accountId,
  onClose,
  row,
}: {
  accountId: string;
  onClose: () => void;
  row: DiscoveryCall;
}) => {
  const allowed = row.practitioner === accountId && row.status !== 'cancelled';
  const titleId = useId();
  const details = useQuery({
    enabled: allowed,
    gcTime: 0,
    queryFn: ({ signal }) => discoveryCalls.details(row.id, signal),
    queryKey: ['practitioner-private', accountId, 'discovery-details', row.id, row.revision],
    retry: false,
  });
  if (!allowed) return null;
  return (
    <Dialog
      aria-labelledby={titleId}
      open
      fullWidth
      maxWidth="sm"
      onClose={onClose}
      slotProps={{ paper: { sx: { backgroundImage: 'none', borderRadius: '1.25rem' } } }}
    >
      <DialogTitle
        component="div"
        id={`${titleId}-header`}
        sx={{ bgcolor: brand.tint, borderBottom: `1px solid ${brand.border}` }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
          <PhoneOutlined sx={{ color: brand.teal, flexShrink: 0, mt: 0.3 }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              component="h2"
              id={titleId}
              sx={{ color: brand.teal, fontSize: '1.35rem', fontWeight: 750 }}
            >
              Call details
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ overflowWrap: 'anywhere' }}>
              {row.patient}
            </Typography>
          </Box>
          <IconButton aria-label="Close call details" onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ '&&': { p: { sm: 3, xs: 2 } } }}>
        <Stack spacing={2.5}>
          {details.isPending && <Typography role="status">Loading client details…</Typography>}
          {details.error && <Alert severity="error">{details.error.message}</Alert>}
          {details.data && (
            <>
              <Box>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', color: brand.teal, mb: 1 }}
                >
                  <PhoneOutlined fontSize="small" />
                  <Typography component="h3" sx={{ fontWeight: 750 }}>
                    Telephone
                  </Typography>
                </Stack>
                <Paper
                  variant="outlined"
                  sx={{ borderColor: brand.border, borderRadius: 1.5, p: 1.5 }}
                >
                  {details.data.phones.length ? (
                    details.data.phones.map(phone => (
                      <Typography
                        key={phone.number + phone.type}
                        sx={{ overflowWrap: 'anywhere', py: 0.5 }}
                      >
                        <Link
                          href={telephoneHref(phone.number)}
                          sx={{ color: brand.action, fontWeight: 700 }}
                        >
                          {phone.number}
                        </Link>
                        {phone.type ? ' · ' + phone.type : ''}
                      </Typography>
                    ))
                  ) : (
                    <Typography color="text.secondary">
                      No telephone number recorded in Cliniko.
                    </Typography>
                  )}
                </Paper>
              </Box>
              <Box>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', color: brand.teal, mb: 1 }}
                >
                  <NotesOutlined fontSize="small" />
                  <Typography component="h3" sx={{ fontWeight: 750 }}>
                    Appointment notes
                  </Typography>
                </Stack>
                <Paper
                  variant="outlined"
                  sx={{ borderColor: brand.border, borderRadius: 1.5, p: 1.5 }}
                >
                  <Typography
                    sx={{ lineHeight: 1.7, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}
                  >
                    {details.data.notes || 'No appointment notes.'}
                  </Typography>
                </Paper>
              </Box>
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ borderTop: `1px solid ${brand.border}`, p: 1.5 }}>
        <Button onClick={onClose} variant="contained" sx={{ textTransform: 'none' }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
