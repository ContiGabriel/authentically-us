import { sessionOptions } from '../../site';
import {
  ApproachList,
  DetailBlock,
  DetailCard,
  DetailIntro,
  Fee,
  FeesGrid,
} from '../../theme/contentStyles';
import { useTranslation } from 'react-i18next';

const approaches = [
  'detailPages.cognitiveBehaviouralTherapyCbt',
  'detailPages.dialecticalBehaviourTherapyDbt',
  'detailPages.polyvagalAndSomaticApproaches',
  'detailPages.personCentredTherapy',
  'detailPages.acceptanceAndCommitmentTherapyAct',
  'detailPages.internalFamilySystemsIfs',
  'detailPages.egoStateTherapy',
  'detailPages.mindfulness',
  'detailPages.somaticYogaExercises',
];

export const Therapy = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.ourCounsellorsDrawOnYourExperience')}</DetailIntro>
      <p>{t('detailPages.ourNeuroAffirmingTherapistsWelcomeAdults')}</p>
      <DetailBlock component="section">
        <h2>{t('detailPages.approachesYourCounsellorMayDrawOn')}</h2>
        <ApproachList>
          {approaches.map(approach => (
            <li key={approach}>{t(approach)}</li>
          ))}
        </ApproachList>
      </DetailBlock>
      <DetailBlock component="section" id="fees">
        <h2>{t('detailPages.sessionFees')}</h2>
        <FeesGrid sx={{ mt: 2 }}>
          {sessionOptions.map(({ duration, fee, name, text }) => (
            <DetailCard component="article" key={name}>
              <h3>{t(name)}</h3>
              <Fee>
                <strong>{fee}</strong> {t('detailPages.perSession')}
              </Fee>
              <p>
                {t(duration)}. {t(text)}
              </p>
            </DetailCard>
          ))}
        </FeesGrid>
      </DetailBlock>
    </>
  );
};
