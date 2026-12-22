import { isManualWorkId } from '../../services/manualWorkHours';
import { brand } from '../../theme/tokens';
import { formatMinutes } from '../placement/hours';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { WorkEntry } from '../../services/practitionerPortal';

const date = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});
const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
export const workStatusLabel = {
  confirmed: 'Confirmed',
  'not-worked': 'Not worked',
  pending: 'Needs review',
};
export const WorkHoursEntry = ({ onReview, row }: { onReview: () => void; row: WorkEntry }) => (
  <Paper
    variant="outlined"
    sx={{
      bgcolor: row.status === 'pending' ? brand.attentionSurface : brand.surface,
      borderColor: row.status === 'pending' ? brand.attentionBorder : brand.border,
      borderRadius: 2,
      p: 1.5,
    }}
  >
    <Stack
      direction={{ sm: 'row', xs: 'column' }}
      spacing={1.5}
      sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
        <CalendarMonthOutlined color="primary" aria-hidden />
        <Stack spacing={0.25}>
          <Typography component="strong">{row.activity}</Typography>
          <Typography color="text.secondary" variant="body2">
            {isManualWorkId(row.id)
              ? `${day.format(new Date(row.date))} · Manual entry`
              : date.format(new Date(row.starts))}
          </Typography>
          {row.status === 'pending' && !row.sourceAttended && (
            <Typography color="text.secondary" variant="caption">
              Attendance was not marked in Cliniko
            </Typography>
          )}
        </Stack>
      </Stack>
      <Stack spacing={0.5} sx={{ minWidth: '9rem' }}>
        <Typography sx={{ fontWeight: 700 }}>
          {row.status === 'not-worked'
            ? 'Not counted'
            : formatMinutes(row.contactMinutes + row.adminMinutes)}
        </Typography>
        <Typography color="text.secondary" variant="caption">
          {formatMinutes(row.contactMinutes)} contact · {formatMinutes(row.adminMinutes)} admin
        </Typography>
      </Stack>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', flexWrap: 'wrap', justifyContent: { sm: 'flex-end' } }}
      >
        <Chip
          size="small"
          label={workStatusLabel[row.status]}
          color={
            row.status === 'confirmed'
              ? 'success'
              : row.status === 'pending'
                ? 'warning'
                : 'default'
          }
          variant="outlined"
        />
        <Button
          size="small"
          variant={row.status === 'pending' ? 'contained' : 'outlined'}
          startIcon={<EditOutlined />}
          onClick={onReview}
        >
          {row.status === 'pending' ? 'Review' : 'View / edit'}
        </Button>
      </Stack>
    </Stack>
  </Paper>
);
