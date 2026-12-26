import {
  DetailBlock,
  DetailIntro,
  FounderCard,
  PolicyContent,
  SupportGrid,
} from '../../theme/contentStyles';
import { useTranslation } from 'react-i18next';

const founders = [
  {
    credentials: 'MBACP (Acc)',
    flipWatercolour: true,
    image: 'carolyn-headshot.jpg',
    name: 'Carolyn Ley',
    paragraphs: [
      'detailPages.carolynIsARegisteredCounsellorAnd',
      'detailPages.sheWorksCollaborativelyAndDrawsOn',
    ],
    watercolour: 'carolyn-watercolour',
  },
  {
    credentials: 'MNCPS (Acc)',
    image: 'sarah-headshot.jpg',
    name: 'Sarah Conti',
    paragraphs: ['detailPages.sarahIsACoFounderAnd', 'detailPages.sheHasWorkedInTheFields'],
    watercolour: 'sarah-watercolour',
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
          {founders.map(
            ({ credentials, flipWatercolour, image, name, paragraphs, watercolour }) => (
              <FounderCard
                component="article"
                key={name}
                sx={{
                  '[data-theme="dark"] &::before': {
                    backgroundImage: `url('/images/team/${watercolour}-dark.jpg')`,
                  },
                  '&::before': {
                    backgroundImage: `url('/images/team/${watercolour}.jpg')`,
                    ...(flipWatercolour && {
                      '@media (min-width: 661px)': {
                        maskImage: 'radial-gradient(ellipse at 28% 25%, black 18%, transparent 70%)',
                      },
                      backgroundPosition: 'left top',
                      transform: 'scaleX(-1)',
                    }),
                  },
                }}
              >
                <img
                  alt={name}
                  height="640"
                  loading="lazy"
                  src={`/images/team/${image}`}
                  width="480"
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
            ),
          )}
        </SupportGrid>
      </DetailBlock>
    </>
  );
};
