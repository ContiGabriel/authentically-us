import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import type { Dashboard } from '../../services/staffService/interfaces';

const date = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});

export const BookingReviewInbox = ({
  busy,
  issues,
  review,
}: {
  busy: boolean;
  issues: Dashboard['bookingIssues'];
  review: (id: string) => void;
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  if (!issues?.length) return null;
  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={2}>
        <Typography component="h2" variant="h6">
          Discovery calls needing review
        </Typography>
        <Alert severity="warning">
          Check the booking reference in Cliniko before contacting the client or creating another
          appointment.
        </Alert>
        {issues.map(issue => (
          <Paper key={issue.id} variant="outlined" sx={{ p: 1.5 }}>
            <Stack
              direction={{ sm: 'row', xs: 'column' }}
              spacing={1}
              sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
            >
              <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700 }}>
                  {date.format(new Date(issue.starts))}
                </Typography>
                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  Reference {issue.id}
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  {issue.patient
                    ? 'Patient ID ' + issue.patient
                    : 'Patient creation needs checking'}
                  {issue.appointment
                    ? ' · Appointment ID ' + issue.appointment
                    : ' · Appointment needs checking'}
                </Typography>
                {issue.state === 'replacement-pending' && (
                  <Typography color="text.secondary" variant="body2">
                    Replacement confirmed. Check for earlier discovery calls that still need to be
                    cancelled.
                  </Typography>
                )}
              </Stack>
              <Button disabled={busy} onClick={() => setSelected(issue.id)} variant="outlined">
                Mark reviewed
              </Button>
            </Stack>
          </Paper>
        ))}
      </Stack>
      <Dialog fullWidth maxWidth="xs" open={Boolean(selected)} onClose={() => setSelected(null)}>
        <DialogTitle>Mark booking as reviewed?</DialogTitle>
        <DialogContent>
          Confirm you have checked the patient and appointment in Cliniko and resolved any
          duplicates or conflicts. This releases the website's hold on the slot.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button
            disabled={busy}
            onClick={() => {
              if (selected) review(selected);
              setSelected(null);
            }}
            variant="contained"
          >
            Confirm review
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};
