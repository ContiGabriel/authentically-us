import { routePaths } from '../../routes/routePaths';
import { ApproachList, DetailActions, DetailBlock, DetailIntro } from '../../theme/contentStyles';
import { Book } from './Book';
import Button from '@mui/material/Button';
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
      <DetailBlock component="section">
        <h2>{t('detailPages.approachesYourCounsellorMayDrawOn')}</h2>
        <ApproachList>
          {approaches.map(approach => (
            <li key={approach}>{t(approach)}</li>
          ))}
        </ApproachList>
      </DetailBlock>
      <DetailActions>
        <Book />
        <Button component="a" href={`${routePaths.whatWeDo}#fees`} variant="outlined">
          {t('detailPages.viewSessionFees')}
        </Button>
      </DetailActions>
    </>
  );
};
