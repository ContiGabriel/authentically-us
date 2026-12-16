import { routePaths } from '../../routes/routePaths';
import { DetailBlock, DetailIntro, TextLink } from '../../theme/contentStyles';
import { useTranslation } from 'react-i18next';

export const WorkplaceWellbeing = ({ overview = false }: { overview?: boolean }) => {
  const { t } = useTranslation();
  const description = t('detailPages.weWorkWithWorkplacesServicesAnd');
  return (
    <DetailBlock component="section" id="organisations">
      {overview ? (
        <>
          <h2>{t('detailPages.workingWithOrganisations')}</h2>
          <p>{description}</p>
        </>
      ) : (
        <DetailIntro>{description}</DetailIntro>
      )}
      <TextLink to={routePaths.contact}>{t('detailPages.askAboutWorkingTogether')}</TextLink>
    </DetailBlock>
  );
};
