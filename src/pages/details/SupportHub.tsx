import { routePaths } from '../../routes/routePaths';
import { DetailIntro, PageLinkGrid } from '../../theme/contentStyles';
import ArrowForward from '@mui/icons-material/ArrowForward';
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined';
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
  {
    hash: 'fees',
    icon: PaymentsOutlined,
    id: 'fees',
    path: routePaths.therapy,
    text: 'detailPages.sessionFeesIntro',
    title: 'detailPages.sessionFees',
  },
];

export const SupportHub = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.supportHubIntro')}</DetailIntro>
      <PageLinkGrid>
        {supportLinks.map(({ hash, icon: Icon, id, path, text, title }) => (
          <li id={id} key={id}>
            <Link hash={hash} to={path}>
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
