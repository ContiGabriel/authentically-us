import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import { PortalMobileNav } from '../layout/PortalMobileNav';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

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
    tab: 'practitionerPortal.appointments',
    title: 'practitionerPortal.upcomingAppointments',
  },
  discovery: {
    path: routePaths.practitionerDiscoveryCalls,
    tab: 'practitionerPortal.discoveryCalls',
    title: 'practitionerPortal.discoveryCalls',
  },
  inbox: {
    path: routePaths.practitionerInbox,
    tab: 'staffPortal.contactInboxTab',
    title: 'staffPortal.contactInbox',
  },
  management: {
    path: routePaths.practitionerManagement,
    tab: 'practitionerPortal.practitioners',
    title: 'practitionerPortal.practitioners',
  },
  placement: {
    path: routePaths.practitionerHours,
    tab: 'practitionerPortal.placementHours',
    title: 'practitionerPortal.placementHours',
  },
  review: {
    path: routePaths.practitionerPlacementReview,
    tab: 'practitionerPortal.approvePlacementHours',
    title: 'practitionerPortal.approvePlacementHours',
  },
  settings: {
    path: routePaths.practitionerSettings,
    tab: 'staffPortal.settings',
    title: 'staffPortal.settings',
  },
  supervision: {
    path: routePaths.practitionerSupervision,
    tab: 'practitionerPortal.supervision',
    title: 'practitionerPortal.supervision',
  },
  work: {
    path: routePaths.practitionerWorkHours,
    tab: 'practitionerPortal.workHours',
    title: 'practitionerPortal.workHours',
  },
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
  const { t } = useTranslation();
  const label = (tab: View) => {
    const task = attention[tab];
    const name = t(portalPages[tab].tab);
    return task && task.count > 0 ? `${name}, ${task.count} ${task.description}` : name;
  };
  const countText = (count: number) => (count > 99 ? '99+' : count);
  const items = tabs.map(tab => ({
    count: attention[tab]?.count ?? 0,
    description: attention[tab]?.description,
    label: t(portalPages[tab].tab),
    path: portalPages[tab].path,
  }));

  if (compact)
    return (
      <PortalMobileNav
        ariaLabel={t('practitionerPortal.pages')}
        currentPath={portalPages[view].path}
        items={items}
      />
    );

  return (
    <Stack
      component="nav"
      aria-label={t('practitionerPortal.pages')}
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
            {t(portalPages[tab].tab)}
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
