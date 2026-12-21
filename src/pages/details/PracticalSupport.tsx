import { DetailBlock, DetailIntro, TopicList } from '../../theme/contentStyles';
import { useTranslation } from 'react-i18next';

const topics = [
  ['detailPages.lifeAfterDiagnosisOrSelfDiscovery', 'detailPages.makeSenseOfAnAssessmentOr'],
  ['detailPages.workAndEducation', 'detailPages.exploreReasonableAdjustmentsAndWaysTo'],
  ['detailPages.executiveFunctioning', 'detailPages.findStrategiesForEverydayDemandsBurnout'],
  ['detailPages.wellbeingAndSafety', 'detailPages.exploreMentalHealthAdvocacyPersonalSafety'],
  ['detailPages.relationships', 'detailPages.recogniseWhatYouNeedAndPractise'],
];

export const PracticalSupport = () => {
  const { t } = useTranslation();
  return (
    <DetailBlock component="section" id="practical">
      <DetailIntro>{t('home.toolsAndStrategiesForEverydayLife')}</DetailIntro>
      <TopicList>
        {topics.map(([title, summary]) => (
          <li key={title}>
            <h2>{t(title)}</h2>
            <p>{t(summary)}</p>
          </li>
        ))}
      </TopicList>
    </DetailBlock>
  );
};
