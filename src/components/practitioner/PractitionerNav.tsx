import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Link } from '@tanstack/react-router';
import { useId, useState } from 'react';

export type View =
  | 'appointments'
  | 'discovery'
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
  discovery: {
    path: routePaths.practitionerDiscoveryCalls,
    tab: 'Discovery calls',
    title: 'Discovery calls',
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
    tab: 'Settings',
    title: 'Settings',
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
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const menuId = useId();
  const open = Boolean(anchor);
  const label = (tab: View) => {
    const task = attention[tab];
    const name = portalPages[tab].tab;
    return task && task.count > 0 ? `${name}, ${task.count} ${task.description}` : name;
  };
  const countText = (count: number) => (count > 99 ? '99+' : count);
  const currentCount = attention[view]?.count ?? 0;

  if (compact)
    return (
      <Box component="nav" aria-label="Practitioner pages">
        <Button
          aria-controls={open ? menuId : undefined}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`Practitioner pages. Current section: ${label(view)}`}
          endIcon={<ExpandMore />}
          fullWidth
          id={`${menuId}-trigger`}
          onClick={event => setAnchor(event.currentTarget)}
          sx={{
            '& .MuiButton-endIcon': { ml: 'auto' },
            bgcolor: brand.tint,
            borderColor: brand.border,
            color: brand.teal,
            gap: 1,
            justifyContent: 'flex-start',
            minHeight: 46,
            textAlign: 'start',
            textTransform: 'none',
          }}
          variant="outlined"
        >
          {portalPages[view].tab}
          {currentCount > 0 && (
            <Chip aria-hidden color="warning" label={countText(currentCount)} size="small" />
          )}
        </Button>
        <Menu
          anchorEl={anchor}
          anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
          open={open}
          onClose={() => setAnchor(null)}
          slotProps={{
            list: { 'aria-labelledby': `${menuId}-trigger`, id: menuId },
            paper: { sx: { minWidth: 'min(16rem, calc(100vw - 2rem))', mt: 0.5 } },
          }}
        >
          {tabs.map(tab => {
            const count = attention[tab]?.count ?? 0;
            return (
              <MenuItem
                aria-current={view === tab ? 'page' : undefined}
                aria-label={label(tab)}
                component={Link}
                key={tab}
                onClick={() => setAnchor(null)}
                selected={view === tab}
                sx={{
                  gap: 1.5,
                  justifyContent: 'space-between',
                  minHeight: 44,
                  whiteSpace: 'normal',
                }}
                to={portalPages[tab].path}
              >
                {portalPages[tab].tab}
                {count > 0 && (
                  <Chip aria-hidden color="warning" label={countText(count)} size="small" />
                )}
              </MenuItem>
            );
          })}
        </Menu>
      </Box>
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
