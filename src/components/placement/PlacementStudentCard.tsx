import { brand } from '../../theme/tokens';
import { formatMinutes } from './hours';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { PlacementStudent } from '../../services/practitionerPortal';

const placementDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

export const PlacementStudentCard = ({
  onReview,
  selected,
  student,
}: {
  onReview: () => void;
  selected: boolean;
  student: PlacementStudent;
}) => {
  const target = student.targetMinutes;
  const progress = target
    ? Math.min(100, Math.floor((student.approvedMinutes / target) * 100))
    : null;
  return (
    <Paper
      variant="outlined"
      sx={{
        bgcolor: selected ? brand.tint : brand.surface,
        borderRadius: 2,
        p: 2,
      }}
    >
      <Stack spacing={1.25}>
        <Stack
          direction="row"
          sx={{
            alignItems: 'start',
            flexWrap: 'wrap',
            gap: 1,
            justifyContent: 'space-between',
          }}
        >
          <Typography component="h3" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
            {student.name}
          </Typography>
          <Chip
            size="small"
            variant="outlined"
            color={student.disabled ? 'warning' : student.active ? 'success' : 'default'}
            label={student.disabled ? 'Suspended' : student.active ? 'Active' : 'Invite pending'}
          />
        </Stack>
        {student.placementStart && (
          <Typography variant="body2" color="text.secondary">
            Placement start {placementDate.format(new Date(student.placementStart))}
          </Typography>
        )}
        <Typography variant="h6" sx={{ color: brand.teal }}>
          {formatMinutes(student.approvedMinutes)} approved
        </Typography>
        {target && progress !== null ? (
          <>
            <LinearProgress
              aria-label={student.name + ' placement target progress'}
              value={progress}
              variant="determinate"
            />
            <Typography variant="body2" color="text.secondary">
              {student.approvedMinutes >= target ? 'Target reached' : progress + '% complete'} ·{' '}
              {formatMinutes(target)} target
            </Typography>
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No target set
          </Typography>
        )}
        <Button
          aria-pressed={selected}
          onClick={onReview}
          sx={{ alignSelf: 'start' }}
          variant={selected ? 'contained' : 'outlined'}
        >
          Review hours
        </Button>
      </Stack>
    </Paper>
  );
};
