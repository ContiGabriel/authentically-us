import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Link } from '@tanstack/react-router';

export type View = 'appointments' | 'placement' | 'review' | 'supervision' | 'work';
export const portalPages = {
  appointments: {
    path: routePaths.practitioner,
    tab: 'Appointments',
    title: 'Upcoming appointments',
  },
  placement: {
    path: routePaths.practitionerHours,
    tab: 'Placement hours',
    title: 'Placement hours',
  },
  review: {
    path: routePaths.practitionerPlacementReview,
    tab: 'Approve placement hours',
    title: 'Approve placement hours',
  },
  supervision: {
    path: routePaths.practitionerSupervision,
    tab: 'Supervision',
    title: 'Supervision',
  },
  work: { path: routePaths.practitionerWorkHours, tab: 'Work hours', title: 'Work hours' },
};
export const PractitionerNav = ({
  attentionCount,
  tabs,
  view,
}: {
  attentionCount: number;
  tabs: View[];
  view: View;
}) => (
  <Stack
    component="nav"
    aria-label="Practitioner pages"
    direction="row"
    sx={{ flexWrap: 'wrap', gap: 1 }}
  >
    {tabs.map(tab => (
      <Button
        aria-current={view === tab ? 'page' : undefined}
        component={Link}
        key={tab}
        to={portalPages[tab].path}
        variant={view === tab ? 'contained' : 'text'}
      >
        {portalPages[tab].tab}
        {tab === 'supervision' && attentionCount > 0 && (
          <Box
            aria-label={attentionCount + ' awaiting confirmation'}
            component="span"
            sx={{
              alignItems: 'center',
              bgcolor: 'warning.dark',
              border: '2px solid',
              borderColor: brand.surface,
              borderRadius: 999,
              boxSizing: 'border-box',
              color: 'common.white',
              display: 'inline-flex',
              fontSize: '0.75rem',
              fontVariantNumeric: 'tabular-nums',
              fontWeight: 700,
              height: 22,
              justifyContent: 'center',
              lineHeight: 1,
              minWidth: 22,
              pointerEvents: 'none',
              position: 'absolute',
              px: 0.5,
              right: 0,
              top: 0,
              transform: 'translate(35%, -35%)',
            }}
          >
            {attentionCount}
          </Box>
        )}
      </Button>
    ))}
  </Stack>
);
