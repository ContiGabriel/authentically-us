import { telephoneHref } from '../../services/businessDetails';
import { discoveryCalls, type DiscoveryCall } from '../../services/discoveryCalls';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';

export const DiscoveryCallDetails = ({
  accountId,
  onClose,
  row,
}: {
  accountId: string;
  onClose: () => void;
  row: DiscoveryCall;
}) => {
  const details = useQuery({
    gcTime: 0,
    queryFn: ({ signal }) => discoveryCalls.details(row.id, signal),
    queryKey: ['practitioner-private', accountId, 'discovery-details', row.id, row.revision],
    retry: false,
  });
  return (
    <Dialog open fullWidth maxWidth="sm" onClose={onClose}>
      <DialogTitle>{row.patient}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {details.isPending && <Typography role="status">Loading client details…</Typography>}
          {details.error && <Alert severity="error">{details.error.message}</Alert>}
          {details.data && (
            <>
              <Typography variant="h6">Telephone</Typography>
              {details.data.phones.length ? (
                details.data.phones.map(phone => (
                  <Typography key={phone.number + phone.type}>
                    <a href={telephoneHref(phone.number)}>{phone.number}</a>
                    {phone.type ? ' · ' + phone.type : ''}
                  </Typography>
                ))
              ) : (
                <Typography color="text.secondary">
                  No telephone number recorded in Cliniko.
                </Typography>
              )}
              <Typography variant="h6">Appointment notes</Typography>
              <Typography sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
                {details.data.notes || 'No appointment notes.'}
              </Typography>
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};
