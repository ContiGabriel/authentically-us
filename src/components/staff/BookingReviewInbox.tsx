import { portalWorkspaceMedia } from '../../theme/pageFlowStyles';
import { brand } from '../../theme/tokens';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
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
    <Paper
      component="section"
      aria-label="Discovery calls needing review"
      variant="outlined"
      sx={{
        borderColor: brand.border,
        borderRadius: '1rem',
        minWidth: 0,
        overflow: 'hidden',
        [portalWorkspaceMedia]: {
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          maxHeight: 'min(35dvh, 22rem)',
          mt: 2,
          mx: 2,
        },
      }}
    >
      <Stack
        direction="row"
        spacing={1.25}
        sx={{
          alignItems: 'center',
          bgcolor: brand.aboutSurface,
          borderBottom: `1px solid ${brand.border}`,
          flexShrink: 0,
          px: 2,
          py: 1.5,
        }}
      >
        <Box sx={{ color: brand.warning, display: 'grid', flexShrink: 0, placeItems: 'center' }}>
          <WarningAmberOutlined />
        </Box>
        <Typography
          component="h2"
          sx={{ color: brand.teal, flex: 1, fontSize: '1.1rem', fontWeight: 750, lineHeight: 1.3 }}
        >
          Discovery calls needing review
        </Typography>
        <Chip
          color="warning"
          label={issues.length >= 50 ? '50+' : issues.length}
          size="small"
          variant="outlined"
        />
      </Stack>
      <Stack
        spacing={1.5}
        sx={{
          p: { sm: 2, xs: 1.5 },
          [portalWorkspaceMedia]: {
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehaviorY: 'contain',
            scrollbarWidth: 'thin',
          },
        }}
      >
        <Alert severity="warning">
          Check the booking reference in Cliniko before contacting the client or creating another
          appointment.
        </Alert>
        {issues.map(issue => (
          <Paper
            key={issue.id}
            variant="outlined"
            sx={{ borderColor: brand.border, borderRadius: 1.5, p: 1.5 }}
          >
            <Stack
              direction={{ sm: 'row', xs: 'column' }}
              spacing={1}
              sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
            >
              <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                <Typography sx={{ color: brand.teal, fontWeight: 750 }}>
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
              <Button
                disabled={busy}
                onClick={() => setSelected(issue.id)}
                startIcon={<CheckCircleOutlined />}
                sx={{ flexShrink: 0, textTransform: 'none' }}
                variant="outlined"
              >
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
