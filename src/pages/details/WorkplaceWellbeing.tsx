import { routePaths } from '../../routes/routePaths';
import {
  DetailBlock,
  DetailCard,
  DetailIntro,
  SupportCardGrid,
  TextLink,
} from '../../theme/contentStyles';
import { brand } from '../../theme/tokens';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import RecordVoiceOverOutlined from '@mui/icons-material/RecordVoiceOverOutlined';
import WorkOutlined from '@mui/icons-material/WorkOutlined';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

const services = [
  { Icon: WorkOutlined, key: 'consultancy' },
  { Icon: GroupsOutlined, key: 'training' },
  { Icon: RecordVoiceOverOutlined, key: 'talks' },
] as const;

export const WorkplaceWellbeing = () => {
  const { t } = useTranslation();
  return (
    <DetailBlock component="section" id="organisations">
      <DetailIntro>{t('detailPages.weWorkWithWorkplacesServicesAnd')}</DetailIntro>
      <SupportCardGrid
        sx={{ '@media (min-width: 700px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' } }}
      >
        {services.map(({ Icon, key }) => (
          <DetailCard key={key} component="section">
            <Icon aria-hidden="true" sx={{ color: brand.action, fontSize: '2rem', mb: 1.5 }} />
            <h2>{t('workplace.' + key)}</h2>
            <p>{t('workplace.' + key + 'Text')}</p>
          </DetailCard>
        ))}
      </SupportCardGrid>
      <Box sx={{ bgcolor: brand.tint, borderRadius: '1.4rem', mt: 3, p: { md: 4, xs: 3 } }}>
        <h2>{t('workplace.start')}</h2>
        <p>{t('workplace.invitation')}</p>
        <TextLink to={routePaths.contact}>{t('detailPages.askAboutWorkingTogether')}</TextLink>
      </Box>
    </DetailBlock>
  );
};
