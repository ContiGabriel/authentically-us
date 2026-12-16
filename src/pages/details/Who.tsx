import {
  DetailBlock,
  DetailIntro,
  FounderCard,
  PolicyContent,
  SupportGrid,
} from '../../theme/contentStyles';
import { Book } from './Book';
import { useTranslation } from 'react-i18next';

const founders = [
  {
    credentials: 'MBACP (Acc)',
    image: 'carolyn.jpg',
    name: 'Carolyn Ley',
    paragraphs: [
      'detailPages.carolynIsARegisteredCounsellorAnd',
      'detailPages.sheWorksCollaborativelyAndDrawsOn',
    ],
  },
  {
    credentials: 'MNCPS (Acc)',
    image: 'sarah.jpg',
    name: 'Sarah Conti',
    paragraphs: ['detailPages.sarahIsACoFounderAnd', 'detailPages.sheHasWorkedInTheFields'],
  },
];

export const Who = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.authenticallyUsCicWasFoundedBy')}</DetailIntro>
      <PolicyContent component="section">
        <h2>{t('detailPages.fromLivedExperienceToCounselling')}</h2>
        <p>{t('detailPages.carolynAndSarahMetWhileTraining')}</p>
        <h2>{t('detailPages.ourMission')}</h2>
        <p>{t('detailPages.weOfferReducedCostTraumaInformed')}</p>
      </PolicyContent>
      <DetailBlock component="section" id="founders">
        <h2>{t('detailPages.meetTheFounders')}</h2>
        <SupportGrid>
          {founders.map(({ credentials, image, name, paragraphs }) => (
            <FounderCard component="article" key={name}>
              <img
                alt={name}
                height="150"
                loading="lazy"
                src={`/images/team/${image}`}
                width="160"
              />
              <h3>{name}</h3>
              <p>
                <strong>
                  {t('detailPages.founderAndDirector') + ' '} {credentials}
                </strong>
              </p>
              {paragraphs.map(paragraph => (
                <p key={paragraph}>{t(paragraph)}</p>
              ))}
            </FounderCard>
          ))}
        </SupportGrid>
      </DetailBlock>
      <Book />
    </>
  );
};
