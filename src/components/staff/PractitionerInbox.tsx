import { useStaffActionMutation, useStaffDashboardQuery } from '../../queries/staffQueries';
import { portalWorkspaceMedia } from '../../theme/pageFlowStyles';
import { BookingReviewInbox } from './BookingReviewInbox';
import { StaffContactInbox } from './StaffContactInbox';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';

export const PractitionerInbox = () => {
  const inbox = useStaffDashboardQuery();
  const action = useStaffActionMutation();
  const error = action.error || inbox.error;

  return (
    <Stack
      spacing={2}
      sx={{
        [portalWorkspaceMedia]: {
          '& > .MuiAlert-root': { flexShrink: 0, mt: 1.5, mx: 2 },
          flex: '1 1 0',
          minHeight: 0,
        },
      }}
    >
      {error && <Alert severity="error">{error.message}</Alert>}
      {inbox.isPending && <p role="status">Loading inbox…</p>}
      {inbox.data && !inbox.isError && (
        <>
          <BookingReviewInbox
            busy={action.isPending}
            issues={inbox.data.bookingIssues}
            review={id => action.mutate({ action: 'review-booking', fields: { id } })}
          />
          <StaffContactInbox
            busy={action.isPending}
            actions={{
              accountId: inbox.data.accountId,
              practitioners: inbox.data.practitioners,
              send: action.mutate,
            }}
            messages={inbox.data.messages}
          />
        </>
      )}
    </Stack>
  );
};
