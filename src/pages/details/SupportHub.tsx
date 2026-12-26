import { routePaths } from '../../routes/routePaths';
import { DetailIntro, PageLinkGrid } from '../../theme/contentStyles';
import ArrowForward from '@mui/icons-material/ArrowForward';
import PsychologyOutlined from '@mui/icons-material/PsychologyOutlined';
import SpaOutlined from '@mui/icons-material/SpaOutlined';
import WorkOutlined from '@mui/icons-material/WorkOutlined';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

const supportLinks = [
  {
    icon: PsychologyOutlined,
    id: 'therapy',
    path: routePaths.therapy,
    text: 'home.neuroAffirmingPersonCentredSupportFor',
    title: 'home.therapyCounselling',
  },
  {
    icon: SpaOutlined,
    id: 'practical',
    path: routePaths.practicalSupport,
    text: 'home.toolsAndStrategiesForEverydayLife',
    title: 'siteLayout.practicalSupport',
  },
  {
    icon: WorkOutlined,
    id: 'organisations',
    path: routePaths.workplaceWellbeing,
    text: 'home.neuroInclusiveGuidanceForIndividualsTeams',
    title: 'siteLayout.workplaceWellbeing',
  },
];

export const SupportHub = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.supportHubIntro')}</DetailIntro>
      <PageLinkGrid
        sx={{
          gridTemplateColumns: { md: 'repeat(3, minmax(0, 1fr))', xs: '1fr' },
          maxWidth: 'none',
        }}
      >
        {supportLinks.map(({ icon: Icon, id, path, text, title }) => (
          <li id={id} key={id}>
            <Link to={path}>
              <span aria-hidden="true" className="page-link-icon">
                <Icon />
              </span>
              <span>
                {t(title)}
                <span className="page-link-description">{t(text)}</span>
              </span>
              <ArrowForward aria-hidden="true" />
            </Link>
          </li>
        ))}
      </PageLinkGrid>
    </>
  );
};
