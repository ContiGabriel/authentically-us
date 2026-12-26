import { resourceGroups } from '../../routes/resourceGuides';
import routeTitles from '../../routes/site-routes.json';
import { DetailBlock } from '../../theme/contentStyles';
import { DetailIntro, PageLinkGrid } from '../../theme/contentStyles';
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined';
import AirOutlined from '@mui/icons-material/AirOutlined';
import ArrowForward from '@mui/icons-material/ArrowForward';
import BedtimeOutlined from '@mui/icons-material/BedtimeOutlined';
import FamilyRestroomOutlined from '@mui/icons-material/FamilyRestroomOutlined';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import PsychologyOutlined from '@mui/icons-material/PsychologyOutlined';
import SelfImprovementOutlined from '@mui/icons-material/SelfImprovementOutlined';
import SpaOutlined from '@mui/icons-material/SpaOutlined';
import SportsEsportsOutlined from '@mui/icons-material/SportsEsportsOutlined';
import WaterDropOutlined from '@mui/icons-material/WaterDropOutlined';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

const guideIcons = {
  '/resources/body-doubling': GroupsOutlined,
  '/resources/breathwork-basics': AirOutlined,
  '/resources/communication-skills': ForumOutlined,
  '/resources/daily-grounding-techniques': SelfImprovementOutlined,
  '/resources/gamifying-tasks': SportsEsportsOutlined,
  '/resources/managing-money': AccountBalanceWalletOutlined,
  '/resources/neurodivergence-and-hormones': SpaOutlined,
  '/resources/neurodivergence-and-masculinity': PsychologyOutlined,
  '/resources/neurodivergent-partner': FavoriteBorder,
  '/resources/parent-wellbeing': FamilyRestroomOutlined,
  '/resources/sleep-hygiene-and-wind-down': BedtimeOutlined,
  '/resources/somatic-reset': WaterDropOutlined,
};

export const ResourceHub = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.freeGuidesWorkbooksAndTemplatesFor')}</DetailIntro>
      {resourceGroups.map(({ key, paths }) => (
        <DetailBlock component="section" key={key}>
          <h2>{t('resourceGuides.groups.' + key)}</h2>
          <PageLinkGrid sx={{ mt: 2 }}>
            {paths.map(path => {
              const Icon = guideIcons[path];
              return (
                <li key={path}>
                  <Link to={path}>
                    <span aria-hidden="true" className="page-link-icon">
                      <Icon />
                    </span>
                    <span>{t(routeTitles[path])}</span>
                    <ArrowForward aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </PageLinkGrid>
        </DetailBlock>
      ))}
    </>
  );
};
