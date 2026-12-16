import { Action } from '../../components/Action';
import { routePaths } from '../../routes/routePaths';
import { DetailCard, SplitSection, TextLink } from '../../theme/homeStyles';
import Groups from '@mui/icons-material/Groups';
import { useTranslation } from 'react-i18next';

export const Resources = () => {
  const { t } = useTranslation();
  return (
    <SplitSection aria-labelledby="resources-title" id="resources">
      <div>
        <h2 id="resources-title">{t('home.resourcesForEverydayLife')}</h2>
        <p>{t('home.browseTheFreeGuidesOnWinding')}</p>
        <Action href={routePaths.resources} outline>
          {t('home.exploreTheResourceHub')}
        </Action>
      </div>
      <DetailCard id="community">
        <Groups aria-hidden="true" />
        <h3>{t('home.stayConnected')}</h3>
        <p>{t('home.signUpForTheAuthenticallyUs')}</p>
        <TextLink hash="newsletter" to={routePaths.resources}>
          {t('newsletter.homeLink')}
        </TextLink>
      </DetailCard>
    </SplitSection>
  );
};
