import { routePaths } from '../../routes/routePaths';
import { sessionOptions } from '../../site.js';
import {
  DetailBlock,
  DetailCard,
  DetailIntro,
  Fee,
  FeesGrid,
  TextLink,
  TopicList,
} from '../../theme/contentStyles';
import { Book } from './Book';
import { useTranslation } from 'react-i18next';

export const practicalHelp = [
  ['detailPages.lifeAfterDiagnosisOrSelfDiscovery', 'detailPages.makeSenseOfAnAssessmentOr'],
  ['detailPages.workAndEducation', 'detailPages.exploreReasonableAdjustmentsAndWaysTo'],
  ['detailPages.executiveFunctioning', 'detailPages.findStrategiesForEverydayDemandsBurnout'],
  ['detailPages.wellbeingAndSafety', 'detailPages.exploreMentalHealthAdvocacyPersonalSafety'],
  ['detailPages.relationships', 'detailPages.recogniseWhatYouNeedAndPractise'],
];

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
      <DetailBlock component="section" id="practical">
        <h2>{t('detailPages.practicalSupport')}</h2>
        <TopicList>
          {practicalHelp.map(([title, summary]) => (
            <li key={title}>
              <h3>{t(title)}</h3>
              <p>{t(summary)}</p>
            </li>
          ))}
        </TopicList>
      </DetailBlock>
      <DetailBlock component="section" id="organisations">
        <h2>{t('detailPages.workingWithOrganisations')}</h2>
        <p>{t('detailPages.weWorkWithWorkplacesServicesAnd')}</p>
        <TextLink to={routePaths.contact}>{t('detailPages.askAboutWorkingTogether')}</TextLink>
      </DetailBlock>
    </>
  );
};
