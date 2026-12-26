import { Action } from '../../components/Action';
import { routePaths } from '../../routes/routePaths';
import { consultationLink } from '../../site';
import { DetailBlock, DetailCard, DetailIntro, TextLink } from '../../theme/contentStyles';
import { brand } from '../../theme/tokens';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import PsychologyOutlined from '@mui/icons-material/PsychologyOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import SpaOutlined from '@mui/icons-material/SpaOutlined';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useTranslation } from 'react-i18next';

const approaches = [
  {
    Icon: ForumOutlined,
    methods: ['personCentredTherapy', 'internalFamilySystemsIfs', 'egoStateTherapy'],
    title: 'understanding',
  },
  {
    Icon: PsychologyOutlined,
    methods: [
      'cognitiveBehaviouralTherapyCbt',
      'dialecticalBehaviourTherapyDbt',
      'acceptanceAndCommitmentTherapyAct',
    ],
    title: 'patterns',
  },
  {
    Icon: SpaOutlined,
    methods: ['polyvagalAndSomaticApproaches', 'mindfulness', 'somaticYogaExercises'],
    title: 'body',
  },
] as const;

export const Therapy = () => {
  const { t } = useTranslation();
  return (
    <>
      <Box
        sx={{
          alignItems: 'center',
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { md: '1.4fr 1fr', xs: '1fr' },
        }}
      >
        <div>
          <DetailIntro>{t('detailPages.ourCounsellorsDrawOnYourExperience')}</DetailIntro>
          <p>{t('detailPages.ourNeuroAffirmingTherapistsWelcomeAdults')}</p>
        </div>
        <DetailCard component="section" sx={{ bgcolor: brand.tint, boxShadow: 'none' }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', color: brand.teal }}>
            <ScheduleOutlined aria-hidden="true" />
            <h2>{t('therapy.sessions')}</h2>
          </Stack>
          <p>{t('therapy.location')}</p>
          <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 2, mt: 2 }}>
            <Action calendar href={consultationLink}>
              {t('siteLayout.bookADiscoveryCall')}
            </Action>
            <TextLink to={routePaths.contact}>{t('whereWeAre.contactUs')}</TextLink>
          </Stack>
        </DetailCard>
      </Box>
      <DetailBlock component="section">
        <h2>{t('detailPages.approachesYourCounsellorMayDrawOn')}</h2>
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { md: 'repeat(3, minmax(0, 1fr))', xs: '1fr' },
            mt: 3,
          }}
        >
          {approaches.map(({ Icon, methods, title }) => (
            <DetailCard key={title} component="section">
              <Icon aria-hidden="true" sx={{ color: brand.action, fontSize: '2rem', mb: 1.5 }} />
              <h3>{t('therapy.' + title)}</h3>
              <Box
                component="ul"
                sx={{
                  '& li': { borderTop: '1px solid ' + brand.contentDivider, py: 1.25 },
                  lineHeight: 1.55,
                  listStyle: 'none',
                  mb: 0,
                  mt: 2,
                  p: 0,
                }}
              >
                {methods.map(method => (
                  <li key={method}>{t('detailPages.' + method)}</li>
                ))}
              </Box>
            </DetailCard>
          ))}
        </Box>
      </DetailBlock>
    </>
  );
};
