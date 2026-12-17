import { routePaths } from '../../routes/routePaths';
import { AboutCard, AboutSection, ContentSplit, TextLink } from '../../theme/homeStyles';
import { useTranslation } from 'react-i18next';

export const About = () => {
  const { t } = useTranslation();
  return (
    <AboutSection aria-labelledby="about-title" id="about">
      <ContentSplit>
        <div>
          <h2 id="about-title">{t('home.aboutAuthenticallyUs')}</h2>
          <p>{t('home.weReACommunityInterestCompany')}</p>
        </div>
        <AboutCard id="founders">
          <h3>{t('home.meetCarolynAndSarah')}</h3>
          <p>{t('home.coFoundersCarolynLeyAndSarah')}</p>
          <TextLink to={routePaths.whoWeAre}>{t('home.readTheFoundersStories')}</TextLink>
        </AboutCard>
      </ContentSplit>
    </AboutSection>
  );
};
