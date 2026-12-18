import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import { PortalMobileNav } from '../layout/PortalMobileNav';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Link } from '@tanstack/react-router';

export type View =
  | 'appointments'
  | 'inbox'
  | 'management'
  | 'placement'
  | 'review'
  | 'settings'
  | 'supervision'
  | 'work';
export const portalPages = {
  appointments: {
    path: routePaths.practitioner,
    tab: 'Appointments',
    title: 'Upcoming appointments',
  },
  inbox: { path: routePaths.practitionerInbox, tab: 'Contact inbox', title: 'Contact inbox' },
  management: {
    path: routePaths.practitionerManagement,
    tab: 'Practitioners',
    title: 'Practitioners',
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
  settings: {
    path: routePaths.practitionerSettings,
    tab: 'Cliniko settings',
    title: 'Cliniko settings',
  },
  supervision: {
    path: routePaths.practitionerSupervision,
    tab: 'Supervision',
    title: 'Supervision',
  },
  work: { path: routePaths.practitionerWorkHours, tab: 'Work hours', title: 'Work hours' },
};
export const PractitionerNav = ({
  attention,
  tabs,
  view,
}: {
  attention: Partial<Record<View, { count: number; description: string }>>;
  tabs: View[];
  view: View;
}) => {
  const compact = useMediaQuery('(max-width: 699px)');
  const label = (tab: View) => {
    const task = attention[tab];
    const name = portalPages[tab].tab;
    return task && task.count > 0 ? `${name}, ${task.count} ${task.description}` : name;
  };
  const countText = (count: number) => (count > 99 ? '99+' : count);
  const items = tabs.map(tab => ({
    count: attention[tab]?.count ?? 0,
    description: attention[tab]?.description,
    label: portalPages[tab].tab,
    path: portalPages[tab].path,
  }));

  if (compact)
    return (
      <PortalMobileNav
        ariaLabel="Practitioner pages"
        currentPath={portalPages[view].path}
        items={items}
      />
    );

  return (
    <Stack
      component="nav"
      aria-label="Practitioner pages"
      direction="row"
      sx={{ flexWrap: 'wrap', gap: 1 }}
    >
      {tabs.map(tab => {
        const count = attention[tab]?.count ?? 0;
        return (
          <Button
            aria-current={view === tab ? 'page' : undefined}
            aria-label={label(tab)}
            component={Link}
            key={tab}
            to={portalPages[tab].path}
            variant={view === tab ? 'contained' : 'text'}
          >
            {portalPages[tab].tab}
            {count > 0 && (
              <Box
                aria-hidden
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
                {countText(count)}
              </Box>
            )}
          </Button>
        );
      })}
    </Stack>
  );
};
