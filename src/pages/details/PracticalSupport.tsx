import { DetailBlock, DetailIntro, TopicList } from '../../theme/contentStyles';
import { useTranslation } from 'react-i18next';

const topics = [
  ['detailPages.lifeAfterDiagnosisOrSelfDiscovery', 'detailPages.makeSenseOfAnAssessmentOr'],
  ['detailPages.workAndEducation', 'detailPages.exploreReasonableAdjustmentsAndWaysTo'],
  ['detailPages.executiveFunctioning', 'detailPages.findStrategiesForEverydayDemandsBurnout'],
  ['detailPages.wellbeingAndSafety', 'detailPages.exploreMentalHealthAdvocacyPersonalSafety'],
  ['detailPages.relationships', 'detailPages.recogniseWhatYouNeedAndPractise'],
];

export const PracticalSupport = ({ overview = false }: { overview?: boolean }) => {
  const { t } = useTranslation();
  return (
    <DetailBlock component="section" id="practical">
      {overview ? (
        <h2>{t('detailPages.practicalSupport')}</h2>
      ) : (
        <DetailIntro>{t('home.toolsAndStrategiesForEverydayLife')}</DetailIntro>
      )}
      <TopicList>
        {topics.map(([title, summary]) => (
          <li key={title}>
            {overview ? <h3>{t(title)}</h3> : <h2>{t(title)}</h2>}
            <p>{t(summary)}</p>
          </li>
        ))}
      </TopicList>
    </DetailBlock>
  );
};
