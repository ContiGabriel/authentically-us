import { Action } from '../../components/Action';
import { routePaths } from '../../routes/routePaths';
import { consultationLink } from '../../site';
import {
  DetailBlock,
  DetailCard,
  DetailIntro,
  SupportCardGrid,
  TextLink,
} from '../../theme/contentStyles';
import { brand } from '../../theme/tokens';
import EventNoteOutlined from '@mui/icons-material/EventNoteOutlined';
import ExploreOutlined from '@mui/icons-material/ExploreOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import WorkOutlined from '@mui/icons-material/WorkOutlined';
import Stack from '@mui/material/Stack';
import { useTranslation } from 'react-i18next';

const topics = [
  {
    Icon: ExploreOutlined,
    summary: 'makeSenseOfAnAssessmentOr',
    title: 'lifeAfterDiagnosisOrSelfDiscovery',
  },
  {
    Icon: WorkOutlined,
    summary: 'exploreReasonableAdjustmentsAndWaysTo',
    title: 'workAndEducation',
  },
  {
    Icon: EventNoteOutlined,
    summary: 'findStrategiesForEverydayDemandsBurnout',
    title: 'executiveFunctioning',
  },
  {
    Icon: ShieldOutlined,
    summary: 'exploreMentalHealthAdvocacyPersonalSafety',
    title: 'wellbeingAndSafety',
  },
  { Icon: ForumOutlined, summary: 'recogniseWhatYouNeedAndPractise', title: 'relationships' },
] as const;

export const PracticalSupport = () => {
  const { t } = useTranslation();
  return (
    <DetailBlock component="section" id="practical">
      <DetailIntro>{t('home.toolsAndStrategiesForEverydayLife')}</DetailIntro>
      <SupportCardGrid>
        {topics.map(({ Icon, summary, title }) => (
          <DetailCard component="section" key={title}>
            <Icon aria-hidden="true" sx={{ color: brand.action, fontSize: '2rem', mb: 1.5 }} />
            <h2>{t('detailPages.' + title)}</h2>
            <p>{t('detailPages.' + summary)}</p>
          </DetailCard>
        ))}
        <DetailCard component="section" sx={{ bgcolor: brand.tint, boxShadow: 'none' }}>
          <h2>{t('practicalSupport.start')}</h2>
          <p>{t('practicalSupport.invitation')}</p>
          <Stack sx={{ alignItems: 'flex-start', mt: 2 }}>
            <Action calendar href={consultationLink}>
              {t('siteLayout.bookADiscoveryCall')}
            </Action>
            <TextLink to={routePaths.contact}>{t('whereWeAre.contactUs')}</TextLink>
          </Stack>
        </DetailCard>
      </SupportCardGrid>
    </DetailBlock>
  );
};
