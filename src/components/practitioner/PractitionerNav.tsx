import { routePaths } from '../../routes/routePaths';
import { PortalNavigation } from '../layout/PortalNavigation';
import BusinessOutlined from '@mui/icons-material/BusinessOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import DeleteSweepOutlined from '@mui/icons-material/DeleteSweepOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import PhoneInTalkOutlined from '@mui/icons-material/PhoneInTalkOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import { useTranslation } from 'react-i18next';

export type View =
  | 'appointments'
  | 'business'
  | 'cliniko'
  | 'discovery'
  | 'help'
  | 'inbox'
  | 'management'
  | 'placement'
  | 'retention'
  | 'review'
  | 'supervision'
  | 'work';
export const portalPages = {
  appointments: {
    icon: CalendarMonthOutlined,
    path: routePaths.practitioner,
    tab: 'practitionerPortal.appointments',
    title: 'practitionerPortal.upcomingAppointments',
  },
  business: {
    icon: BusinessOutlined,
    path: routePaths.practitionerBusinessSettings,
    tab: 'staffPortal.businessDetails',
    title: 'staffPortal.businessDetails',
  },
  cliniko: {
    icon: LinkOutlined,
    path: routePaths.practitionerClinikoSettings,
    tab: 'staffPortal.cliniko',
    title: 'staffPortal.cliniko',
  },
  discovery: {
    icon: PhoneInTalkOutlined,
    path: routePaths.practitionerDiscoveryCalls,
    tab: 'practitionerPortal.discoveryCalls',
    title: 'practitionerPortal.discoveryCalls',
  },
  help: {
    icon: HelpOutlined,
    path: routePaths.practitionerHelp,
    tab: 'portalNavigation.help',
    title: 'portalNavigation.help',
  },
  inbox: {
    icon: MailOutlined,
    path: routePaths.practitionerInbox,
    tab: 'staffPortal.contactInboxTab',
    title: 'staffPortal.contactInbox',
  },
  management: {
    icon: PeopleOutlined,
    path: routePaths.practitionerManagement,
    tab: 'practitionerPortal.practitioners',
    title: 'practitionerPortal.practitioners',
  },
  placement: {
    icon: SchoolOutlined,
    path: routePaths.practitionerHours,
    tab: 'practitionerPortal.placementHours',
    title: 'practitionerPortal.placementHours',
  },
  retention: {
    icon: DeleteSweepOutlined,
    path: routePaths.practitionerDataRetention,
    tab: 'staffPortal.dataRetention',
    title: 'staffPortal.dataRetention',
  },
  review: {
    icon: FactCheckOutlined,
    path: routePaths.practitionerPlacementReview,
    tab: 'practitionerPortal.approvePlacementHours',
    title: 'practitionerPortal.approvePlacementHours',
  },
  supervision: {
    icon: GroupsOutlined,
    path: routePaths.practitionerSupervision,
    tab: 'practitionerPortal.supervision',
    title: 'practitionerPortal.supervision',
  },
  work: {
    icon: ScheduleOutlined,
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
  const { t } = useTranslation();
  const personalTabs: View[] = ['appointments', 'work', 'supervision', 'placement'];
  const settingsTabs: View[] = ['business', 'cliniko', 'retention'];
  const items = tabs.map(tab => ({
    count: attention[tab]?.count ?? 0,
    description: attention[tab]?.description,
    help: tab === 'help',
    icon: portalPages[tab].icon,
    label: t(portalPages[tab].tab),
    path: portalPages[tab].path,
    personal: personalTabs.includes(tab),
    setting: settingsTabs.includes(tab),
  }));

  return (
    <PortalNavigation
      ariaLabel={t('practitionerPortal.pages')}
      currentPath={portalPages[view].path}
      groups={[
        { items: items.filter(item => item.personal), label: t('portalNavigation.myPractice') },
        {
          items: items.filter(item => !item.personal && !item.setting && !item.help),
          label: t('portalNavigation.practiceManagement'),
        },
        { items: items.filter(item => item.setting), label: t('staffPortal.settings') },
        { items: items.filter(item => item.help), label: t('portalNavigation.support') },
      ]}
    />
  );
};
