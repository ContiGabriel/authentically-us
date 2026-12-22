import { ManualWorkFields, todayWorkDate } from './ManualWorkFields';
import { parseWorkMinutes, WorkMinutesFields } from './WorkMinutesFields';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import type { ManualWorkActivity } from '../../services/manualWorkHours';
import type { ManualWorkEntry } from '../../services/practitionerPortal';

export const ManualWorkEntryDialog = ({
  busy,
  close,
  error,
  save,
}: {
  busy: boolean;
  close: () => void;
  error?: string;
  save: (entry: ManualWorkEntry) => void;
}) => {
  const [id] = useState(() => 'm' + crypto.randomUUID().replaceAll('-', '').slice(0, 19));
  const [date, setDate] = useState(todayWorkDate);
  const [activity, setActivity] = useState<ManualWorkActivity>('Administration');
  const [admin, setAdmin] = useState('0');
  const [contact, setContact] = useState('0');
  const { adminMinutes, contactMinutes, valid } = parseWorkMinutes(contact, admin);
  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open
      onClose={busy ? undefined : close}
      aria-labelledby="manual-work-title"
    >
      <DialogTitle id="manual-work-title">Add manual work hours</DialogTitle>
      <DialogContent dividers>
        <Stack
          component="form"
          id="manual-work-form"
          spacing={2}
          onSubmit={event => {
            event.preventDefault();
            if (valid && !busy) save({ activity, adminMinutes, contactMinutes, date, id });
          }}
        >
          <Typography color="text.secondary">
            Record work that is missing from your saved appointment log. Check Needs review first to
            avoid recording the same work twice. Use admin minutes for other non-client activities
            such as meetings or training.
          </Typography>
          <ManualWorkFields
            activity={activity}
            date={date}
            disabled={busy}
            changeActivity={setActivity}
            changeDate={setDate}
          />
          <WorkMinutesFields
            admin={admin}
            contact={contact}
            busy={busy}
            changeAdmin={setAdmin}
            changeContact={setContact}
          />
          <Typography color="text.secondary" variant="body2">
            Adding this entry confirms that you worked these hours. You can correct it later and the
            changes will be recorded.
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button disabled={busy} onClick={close}>
          Cancel
        </Button>
        <Button variant="contained" type="submit" form="manual-work-form" disabled={busy || !valid}>
          {busy ? 'Saving…' : 'Add confirmed entry'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
