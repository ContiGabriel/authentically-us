import { isManualWorkId, type ManualWorkActivity } from '../../services/manualWorkHours';
import { formatMinutes } from '../placement/hours';
import { ManualWorkFields } from './ManualWorkFields';
import { workStatusLabel } from './WorkHoursEntry';
import { parseWorkMinutes, WorkMinutesFields } from './WorkMinutesFields';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import type { WorkEntry, WorkHoursReview } from '../../services/practitionerPortal';

const time = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});
export const WorkHoursReviewDialog = ({
  busy,
  close,
  error,
  row,
  save,
}: {
  busy: boolean;
  close: () => void;
  error?: string;
  row: WorkEntry;
  save: (input: WorkHoursReview) => void;
}) => {
  const [contact, setContact] = useState(String(row.contactMinutes));
  const [admin, setAdmin] = useState(String(row.adminMinutes));
  const manual = isManualWorkId(row.id);
  const [activity, setActivity] = useState(row.activity as ManualWorkActivity);
  const [date, setDate] = useState(row.date);
  const { adminMinutes, contactMinutes, valid } = parseWorkMinutes(contact, admin);
  const input = { id: row.id, revision: row.revision };
  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open
      onClose={busy ? undefined : close}
      aria-labelledby="work-review-title"
    >
      <DialogTitle id="work-review-title">
        {row.status === 'pending' ? 'Review work hours' : 'Edit work hours'}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Stack spacing={0.5}>
            <Typography variant="h6">{row.activity}</Typography>
            {!manual && (
              <Typography color="text.secondary">{time.format(new Date(row.starts))}</Typography>
            )}
            <Typography color="text.secondary" variant="body2">
              Originally recorded: {formatMinutes(row.originalContactMinutes)} contact ·{' '}
              {formatMinutes(row.originalAdminMinutes)} admin
            </Typography>
          </Stack>
          <Typography>
            Confirm the time you actually worked. You can adjust contact and administration minutes
            separately, or mark the entry as not worked.
          </Typography>
          {manual && (
            <ManualWorkFields
              activity={activity}
              date={date}
              disabled={busy}
              changeActivity={setActivity}
              changeDate={setDate}
            />
          )}
          <WorkMinutesFields
            admin={admin}
            contact={contact}
            busy={busy}
            changeAdmin={setAdmin}
            changeContact={setContact}
          />
          {error && <Alert severity="error">{error}</Alert>}
          {row.changes.length > 0 && (
            <>
              <Divider />
              <Typography variant="subtitle2">Review history</Typography>
              <Stack spacing={1}>
                {[...row.changes].reverse().map(change => (
                  <Typography key={change.at} variant="body2" color="text.secondary">
                    {time.format(new Date(change.at))} ·{' '}
                    {change.from
                      ? `${workStatusLabel[change.from.status]} (${formatMinutes(change.from.contactMinutes + change.from.adminMinutes)}) → `
                      : 'Manual entry added · '}
                    {workStatusLabel[change.to.status]} (
                    {formatMinutes(change.to.contactMinutes + change.to.adminMinutes)})
                    {change.to.date && ` · ${change.to.date}`}
                    {change.to.activity && ` · ${change.to.activity}`}
                  </Typography>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1, p: 2 }}>
        <Button disabled={busy} onClick={close}>
          Cancel
        </Button>
        {row.status !== 'not-worked' && (
          <Button
            color="inherit"
            disabled={busy}
            onClick={() => save({ ...input, action: 'not-worked' })}
          >
            Not worked
          </Button>
        )}
        <Button
          variant="contained"
          disabled={busy || !valid}
          onClick={() =>
            save({
              ...input,
              action: 'confirm',
              adminMinutes,
              contactMinutes,
              ...(manual && { activity, date }),
            })
          }
        >
          Confirm worked
        </Button>
      </DialogActions>
    </Dialog>
  );
};
