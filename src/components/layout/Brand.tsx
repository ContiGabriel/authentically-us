import { routePaths } from '../../routes/routePaths';
import { BrandLink, BrandName, Tagline } from './Navigation';
import { useTranslation } from 'react-i18next';

export const Brand = () => {
  const { t } = useTranslation();

  return (
    <BrandLink aria-label={t('siteLayout.authenticallyUsCicHome')} to={routePaths.home}>
      <img alt="" height="100" src="/logos/logo-teal-sage.png" width="100" />
      <BrandName>
        {t('siteLayout.authentically')}
        <span>{t('siteLayout.us')}</span>
      </BrandName>
      <Tagline>{t('siteLayout.mentalHealthNeurodiversitySupport')}</Tagline>
    </BrandLink>
  );
};
