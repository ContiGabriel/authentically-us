import { Action } from '../../components/Action';
import { routePaths } from '../../routes/routePaths';
import { ContentSection, HomeClosing } from '../../theme/homeStyles';
import { useTranslation } from 'react-i18next';

export const Resources = () => {
  const { t } = useTranslation();
  return (
    <HomeClosing>
      <ContentSection aria-labelledby="resources-title" id="resources">
        <h2 id="resources-title">{t('home.resourcesForEverydayLife')}</h2>
        <p>{t('home.browseTheFreeGuidesOnWinding')}</p>
        <Action href={routePaths.resources} outline>
          {t('home.exploreTheResourceHub')}
        </Action>
      </ContentSection>
    </HomeClosing>
  );
};
