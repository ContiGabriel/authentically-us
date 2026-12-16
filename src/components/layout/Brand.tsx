import logo112 from '../../assets/logo-teal-sage-112.png';
import logo160 from '../../assets/logo-teal-sage-160.png';
import logo56 from '../../assets/logo-teal-sage-56.png';
import logo80 from '../../assets/logo-teal-sage-80.png';
import { routePaths } from '../../routes/routePaths';
import { BrandLink, BrandName, Tagline } from './headerStyles';
import { useTranslation } from 'react-i18next';

export const Brand = () => {
  const { t } = useTranslation();

  return (
    <BrandLink aria-label={t('siteLayout.authenticallyUsCicHome')} to={routePaths.home}>
      <img
        alt=""
        height="80"
        sizes="(max-width: 660px) clamp(2.65rem, 12vw, 3.6rem), (max-width: 1280px) clamp(3.5rem, 5.1vw, 4.2rem), clamp(3.9rem, 5.1vw, 4.9rem)"
        src={logo80}
        srcSet={`${logo56} 56w, ${logo80} 80w, ${logo112} 112w, ${logo160} 160w`}
        width="80"
      />
      <BrandName>
        {t('siteLayout.authentically')}
        <span>{t('siteLayout.us')}</span>
      </BrandName>
      <Tagline>{t('siteLayout.mentalHealthNeurodiversitySupport')}</Tagline>
    </BrandLink>
  );
};
