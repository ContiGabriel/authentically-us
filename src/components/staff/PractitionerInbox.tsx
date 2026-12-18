import { useStaffActionMutation, useStaffDashboardQuery } from '../../queries/staffQueries';
import { StaffContactInbox } from './StaffContactInbox';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';

export const PractitionerInbox = () => {
  const inbox = useStaffDashboardQuery();
  const action = useStaffActionMutation();
  const error = action.error || inbox.error;

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error.message}</Alert>}
      {inbox.isPending && <p role="status">Loading inbox…</p>}
      {inbox.data && !inbox.isError && (
        <StaffContactInbox
          busy={action.isPending}
          markHandled={id => action.mutate({ action: 'handle-message', fields: { id } })}
          messages={inbox.data.messages}
        />
      )}
    </Stack>
  );
};
