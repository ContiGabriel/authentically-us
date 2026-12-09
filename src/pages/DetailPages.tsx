import { Action } from '../components/Action';
import { NewsletterForm } from '../components/NewsletterForm';
import { routePaths } from '../routes/routePaths';
import routes from '../routes/site-routes.json';
import { consultationLink, practiceContact, sessionOptions } from '../site.js';
import {
  ApproachList,
  ContactAddress,
  DetailActions,
  DetailBlock,
  DetailCard,
  DetailIntro,
  Fee,
  FeesGrid,
  FounderCard,
  GuideList,
  PageSection,
  PolicyContent,
  SignupCard,
  SupportGrid,
  TextLink,
  TopicList,
} from '../theme/contentStyles';
import { ContactPage } from './ContactPage';
import { Accessibility, Privacy, Terms } from './Policies';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import Button from '@mui/material/Button';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { ComponentType } from 'react';

export const practicalHelp = [
  ['detailPages.lifeAfterDiagnosisOrSelfDiscovery', 'detailPages.makeSenseOfAnAssessmentOr'],
  ['detailPages.workAndEducation', 'detailPages.exploreReasonableAdjustmentsAndWaysTo'],
  ['detailPages.executiveFunctioning', 'detailPages.findStrategiesForEverydayDemandsBurnout'],
  ['detailPages.wellbeingAndSafety', 'detailPages.exploreMentalHealthAdvocacyPersonalSafety'],
  ['detailPages.relationships', 'detailPages.recogniseWhatYouNeedAndPractise'],
];

const guides = [
  [
    'detailPages.sleepHygieneWindDownGuide',
    'e6de46_4d34d3aefc2b41c58282f1e1c3fe3f42.pdf',
    'sleep-hygiene-and-wind-down.pdf',
  ],
  [
    'detailPages.dailyGroundingTechniquesGuide',
    'e6de46_c30e76a1797b42d58778ffd883022dce.pdf',
    'daily-grounding-techniques.pdf',
  ],
  [
    'detailPages.breathworkBasicsGuide',
    'e6de46_cc98d6cb51d04ec89cf6b43cd2871ec9.pdf',
    'breathwork-basics.pdf',
  ],
  [
    'detailPages.somaticResetGuide',
    'e6de46_8e68348fa7a344ae977af83aab35720f.pdf',
    'somatic-reset.pdf',
  ],
];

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

export const ContactDetails = () => {
  const { t } = useTranslation();
  return (
    <ContactAddress>
      <a href={practiceContact.emailHref}>
        <MailOutlineIcon aria-hidden="true" />
        {practiceContact.email}
      </a>
      <a href={practiceContact.phoneHref}>
        <PhoneOutlinedIcon aria-hidden="true" />
        {practiceContact.phone}
      </a>
      <span>
        <PlaceOutlinedIcon aria-hidden="true" />
        {t('detailPages.theCoachHouseUnits12')}
        <br />
        {t('detailPages.churchLaneNortonWorcesterWr52ps')}
      </span>
    </ContactAddress>
  );
};

const Book = () => {
  const { t } = useTranslation();
  return <Action href={consultationLink}>{t('detailPages.bookAFreeConsultation')}</Action>;
};

export const Newsletter = () => {
  const { t } = useTranslation();
  return (
    <SignupCard aria-labelledby="newsletter-title" component="section" id="newsletter" sx={{
      alignItems: 'start',
      display: 'grid',
      gap: { md: 4, xs: 2.5 },
      gridTemplateColumns: { md: 'minmax(0, 1fr) minmax(0, 31rem)', xs: 'minmax(0, 1fr)' },
      scrollMarginTop: '7rem',
    }}>
      <div>
        <h2 id="newsletter-title">{t('detailPages.stayConnected')}</h2>
        <p>{t('newsletter.intro')}</p>
      </div>
      <NewsletterForm />
    </SignupCard>
  );
};

const Who = () => {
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

const Services = () => {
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

const Therapy = () => {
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

const ResourceHub = () => {
  const { t } = useTranslation();
  return (
    <>
      <DetailIntro>{t('detailPages.freeGuidesWorkbooksAndTemplatesFor')}</DetailIntro>
      <GuideList>
        {guides.map(([title, file, downloadName]) => (
          <li key={file}>
            <a download={downloadName} href={`/_files/ugd/${file}`}>
              <FileDownloadOutlinedIcon aria-hidden="true" />
              <span>{t(title)}</span>
              <small>{t('detailPages.downloadPdf')}</small>
            </a>
          </li>
        ))}
      </GuideList>
      <Newsletter />
    </>
  );
};

const pages: Record<string, ComponentType> = {
  '/blank': Privacy,
  [routePaths.accessibility]: Accessibility,
  [routePaths.privacy]: Privacy,
  [routePaths.resources]: ResourceHub,
  [routePaths.terms]: Terms,
  [routePaths.therapy]: Therapy,
  [routePaths.whatWeDo]: Services,
  [routePaths.whoWeAre]: Who,
};

export const DetailPage = ({ path }: { path: string }) => {
  const { t } = useTranslation();

  if (path === routePaths.contact) return <ContactPage />;
  const Page = pages[path];
  return (
    <PageSection component="article">
      <h1>{Page ? t(routes[path as keyof typeof routes]) : t('detailPages.pageNotFound')}</h1>
      {Page ? (
        <Page />
      ) : (
        <p>
          <Link to={routePaths.home}>{t('detailPages.returnToTheHomepage')}</Link>
        </p>
      )}
    </PageSection>
  );
};
