import { Action } from '../../components/Action';
import { WelcomeHeading, WelcomeSection, WelcomeSplit } from '../../theme/homeStyles';
import { useTranslation } from 'react-i18next';

export const Welcome = () => {
  const { t } = useTranslation();
  return (
    <WelcomeSection aria-labelledby="welcome-title">
      <WelcomeSplit>
        <WelcomeHeading id="welcome-title">{t('home.aSpaceWhereYouCanBe')}</WelcomeHeading>
        <p>{t('home.whetherYouReSeekingSupportAfter')}</p>
        <Action href="#about">{t('home.aboutAuthenticallyUs')}</Action>
      </WelcomeSplit>
    </WelcomeSection>
  );
};
