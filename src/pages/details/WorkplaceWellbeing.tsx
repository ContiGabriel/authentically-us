import { routePaths } from '../../routes/routePaths';
import { DetailBlock, DetailIntro, TextLink } from '../../theme/contentStyles';
import { useTranslation } from 'react-i18next';

export const WorkplaceWellbeing = () => {
  const { t } = useTranslation();
  const description = t('detailPages.weWorkWithWorkplacesServicesAnd');
  return (
    <DetailBlock component="section" id="organisations">
      <DetailIntro>{description}</DetailIntro>
      <TextLink to={routePaths.contact}>{t('detailPages.askAboutWorkingTogether')}</TextLink>
    </DetailBlock>
  );
};
