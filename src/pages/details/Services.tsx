import { sessionOptions } from '../../site.js';
import { DetailCard, DetailIntro, Fee, FeesGrid } from '../../theme/contentStyles';
import { Book } from './Book';
import { PracticalSupport } from './PracticalSupport';
import { WorkplaceWellbeing } from './WorkplaceWellbeing';
import { useTranslation } from 'react-i18next';

export const Services = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.ourNeuroAffirmingTherapistsWelcomeAdults')}</DetailIntro>
      <FeesGrid id="fees">
        {sessionOptions.map(({ duration, fee, name, text }) => (
          <DetailCard component="article" key={name}>
            <h2>{t(name)}</h2>
            <Fee>
              <strong>{fee}</strong> {' ' + t('detailPages.perSession')}
            </Fee>
            <p>
              {t(duration)}. {t(text)}
            </p>
          </DetailCard>
        ))}
      </FeesGrid>
      <Book />
      <PracticalSupport overview />
      <WorkplaceWellbeing overview />
    </>
  );
};
