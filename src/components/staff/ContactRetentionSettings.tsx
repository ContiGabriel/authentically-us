import { staffInboxQueryKey } from '../../queries/staffQueries';
import { ApiError, request } from '../../services/apiClient';
import { SettingsSection } from './SettingsSection';
import DeleteSweepOutlined from '@mui/icons-material/DeleteSweepOutlined';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

const url = '/api/admin/contact-retention';
const queryKey = ['private', 'contact-retention'] as const;
type Retention = { days: number | null; revision: string };

const RetentionForm = ({
  onSaved,
  saved,
}: {
  onSaved: (deleted: number) => void;
  saved: Retention;
}) => {
  const cache = useQueryClient();
  const [enabled, setEnabled] = useState(saved.days !== null);
  const [days, setDays] = useState(String(saved.days ?? 90));
  const [confirm, setConfirm] = useState(false);
  const period = enabled ? Number(days) : null;
  const valid =
    period === null ||
    (days.trim() !== '' && Number.isInteger(period) && period >= 1 && period <= 36500);
  const changed = period !== saved.days;
  const save = useMutation({
    mutationFn: () =>
      request<Retention & { deleted: number }>(url, {
        body: { days: period, revision: saved.revision },
      }),
    onError: () => setConfirm(false),
    onSuccess: async result => {
      setConfirm(false);
      cache.setQueryData(queryKey, { days: result.days, revision: result.revision });
      if (result.deleted)
        await cache.resetQueries({ queryKey: [...staffInboxQueryKey, 'handled'] });
      await cache.invalidateQueries({ queryKey: staffInboxQueryKey });
      onSaved(result.deleted);
    },
  });
  return (
    <Stack
      component="form"
      spacing={2}
      onSubmit={event => {
        event.preventDefault();
        if (!valid || !changed || save.isPending) return;
        if (period !== null && (saved.days === null || period < saved.days)) setConfirm(true);
        else save.mutate();
      }}
    >
      <SettingsSection
        icon={DeleteSweepOutlined}
        title="Handled contact messages"
        description="Manage how long completed enquiries remain in the Contact inbox history."
      >
        <FormControlLabel
          label="Automatically delete handled messages"
          control={
            <Switch
              checked={enabled}
              disabled={save.isPending}
              onChange={event => setEnabled(event.target.checked)}
            />
          }
        />
        {enabled ? (
          <>
            <TextField
              label="Retention period (days)"
              type="number"
              value={days}
              disabled={save.isPending}
              onChange={event => setDays(event.target.value)}
              error={!valid}
              helperText={
                valid
                  ? 'Measured from the date each message was marked handled.'
                  : 'Enter a whole number between 1 and 36,500 days.'
              }
              slotProps={{ htmlInput: { max: 36500, min: 1, step: 1 } }}
              sx={{ maxWidth: 320 }}
            />
            <Alert severity="info">
              Expired handled messages are permanently deleted when settings are saved and during
              hourly automatic cleanup. Messages awaiting a reply are retained.
            </Alert>
          </>
        ) : (
          <Typography color="text.secondary" variant="body2">
            Handled messages are kept indefinitely.
          </Typography>
        )}
        {save.error && <Alert severity="error">{save.error.message}</Alert>}
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={1}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'flex-end' }}
        >
          <Button
            disabled={!changed || save.isPending}
            onClick={() => {
              setEnabled(saved.days !== null);
              setDays(String(saved.days ?? 90));
              save.reset();
            }}
          >
            Discard changes
          </Button>
          {save.error instanceof ApiError && save.error.status === 409 && (
            <Button onClick={() => void cache.invalidateQueries({ queryKey })}>
              Reload settings
            </Button>
          )}
          <Button
            type="submit"
            variant="contained"
            startIcon={<SaveOutlined />}
            disabled={!changed || !valid || save.isPending}
          >
            {save.isPending ? 'Saving…' : 'Save retention settings'}
          </Button>
        </Stack>
      </SettingsSection>
      <Dialog
        open={confirm}
        onClose={save.isPending ? undefined : () => setConfirm(false)}
        aria-labelledby="retention-confirm-title"
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle id="retention-confirm-title">Confirm automatic deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Handled messages older than {period} {period === 1 ? 'day' : 'days'} will be permanently
            deleted when you save. Future handled messages will be removed after this period.
            Deleted enquiries cannot be recovered from the inbox.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button disabled={save.isPending} onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button
            disabled={save.isPending}
            color="primary"
            variant="contained"
            onClick={() => save.mutate()}
          >
            Confirm and save
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
export const ContactRetentionSettings = () => {
  const [notice, setNotice] = useState<string>();
  const query = useQuery({
    gcTime: 0,
    queryFn: ({ signal }) => request<Retention>(url, { signal }),
    queryKey,
    refetchOnWindowFocus: false,
    retry: false,
  });
  if (query.error) return <Alert severity="error">{query.error.message}</Alert>;
  if (!query.data) return <Typography role="status">Loading retention settings…</Typography>;
  return (
    <Stack spacing={2}>
      {notice && (
        <Alert severity="success" onClose={() => setNotice(undefined)}>
          {notice}
        </Alert>
      )}
      <RetentionForm
        key={query.data.revision}
        saved={query.data}
        onSaved={deleted =>
          setNotice(
            deleted
              ? `Retention settings saved. ${deleted} handled ${deleted === 1 ? 'message' : 'messages'} deleted.`
              : 'Retention settings saved.',
          )
        }
      />
    </Stack>
  );
};
