import { resourceGuidePaths } from '../../routes/resourceGuides';
import routeTitles from '../../routes/site-routes.json';
import { DetailIntro, PageLinkGrid } from '../../theme/contentStyles';
import AirOutlined from '@mui/icons-material/AirOutlined';
import ArrowForward from '@mui/icons-material/ArrowForward';
import BedtimeOutlined from '@mui/icons-material/BedtimeOutlined';
import SelfImprovementOutlined from '@mui/icons-material/SelfImprovementOutlined';
import WaterDropOutlined from '@mui/icons-material/WaterDropOutlined';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

const guideIcons = {
  '/resources/breathwork-basics': AirOutlined,
  '/resources/daily-grounding-techniques': SelfImprovementOutlined,
  '/resources/sleep-hygiene-and-wind-down': BedtimeOutlined,
  '/resources/somatic-reset': WaterDropOutlined,
};

export const ResourceHub = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.freeGuidesWorkbooksAndTemplatesFor')}</DetailIntro>
      <PageLinkGrid>
        {resourceGuidePaths.map(path => {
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
    </>
  );
};
