import logo160 from '../../assets/logo-teal-sage-160.png';
import logo80 from '../../assets/logo-teal-sage-80.png';
import { routePaths } from '../../routes/routePaths';
import { BrandLink, BrandName, Tagline } from './Navigation';
import { useTranslation } from 'react-i18next';

export const Brand = () => {
  const { t } = useTranslation();

  return (
    <BrandLink aria-label={t('siteLayout.authenticallyUsCicHome')} to={routePaths.home}>
      <img alt="" height="80" src={logo80} srcSet={`${logo80} 1x, ${logo160} 2x`} width="80" />
      <BrandName>
        {t('siteLayout.authentically')}
        <span>{t('siteLayout.us')}</span>
      </BrandName>
      <Tagline>{t('siteLayout.mentalHealthNeurodiversitySupport')}</Tagline>
    </BrandLink>
  );
};
