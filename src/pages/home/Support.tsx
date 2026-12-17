import { routePaths } from '../../routes/routePaths';
import { ContentSection, DetailCard, SupportGrid, TextLink } from '../../theme/homeStyles';
import Psychology from '@mui/icons-material/Psychology';
import WorkOutlined from '@mui/icons-material/WorkOutlined';
import { useTranslation } from 'react-i18next';

export const Support = () => {
  const { t } = useTranslation();
  return (
    <ContentSection aria-labelledby="support-title" id="support">
      <h2 id="support-title">{t('home.supportThatFitsYou')}</h2>
      <p>{t('home.exploreCounsellingAndPracticalSupportOnline')}</p>
      <SupportGrid>
        <DetailCard id="therapy">
          <Psychology aria-hidden="true" />
          <h3>{t('home.neuroAffirmingTherapy')}</h3>
          <p>{t('home.workWithAQualifiedCounsellorTo')}</p>
          <TextLink to={routePaths.therapy}>{t('home.readAboutTheTherapyApproaches')}</TextLink>
        </DetailCard>
        <DetailCard id="practical">
          <WorkOutlined aria-hidden="true" />
          <h3>{t('home.practicalSupport')}</h3>
          <p>{t('home.exploreWhatADiagnosisOrSelf')}</p>
          <TextLink to={routePaths.practicalSupport}>{t('siteLayout.practicalSupport')}</TextLink>
        </DetailCard>
      </SupportGrid>
    </ContentSection>
  );
};
