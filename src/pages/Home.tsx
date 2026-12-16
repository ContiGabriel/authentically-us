import { Action } from '../components/Action';
import heroImages from '../hero-images.json';
import { routePaths } from '../routes/routePaths';
import { consultationLink } from '../site';
import {
  AboutCard,
  AboutSection,
  ContentSection,
  ContentSplit,
  DetailCard,
  HeroActions,
  HeroArt,
  HeroCopy,
  HeroEyebrow,
  HeroSection,
  PillarIcon,
  PillarLink,
  PillarsGrid,
  SplitSection,
  SupportGrid,
  TextLink,
  WelcomeHeading,
  WelcomeQuote,
  WelcomeQuoteSlides,
  WelcomeSection,
  WelcomeSplit,
} from '../theme/homeStyles';
import Groups from '@mui/icons-material/Groups';
import Psychology from '@mui/icons-material/Psychology';
import WorkOutlined from '@mui/icons-material/WorkOutlined';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const pillars: {
  href: string;
  icon: keyof typeof supportIcons;
  text: string;
  title: string;
  tone: string;
}[] = [
  {
    href: routePaths.therapy,
    icon: 'brain',
    text: 'home.neuroAffirmingPersonCentredSupportFor',
    title: 'home.therapyCounselling',
    tone: 'sage',
  },
  {
    href: '#community',
    icon: 'community',
    text: 'home.aWelcomingSpaceToShareLearn',
    title: 'home.communityConnection',
    tone: 'yellow',
  },
  {
    href: `${routePaths.whatWeDo}#practical`,
    icon: 'sprout',
    text: 'home.toolsAndStrategiesForEverydayLife',
    title: 'home.practicalSupport2',
    tone: 'leaf',
  },
  {
    href: `${routePaths.whatWeDo}#organisations`,
    icon: 'briefcase',
    text: 'home.neuroInclusiveGuidanceForIndividualsTeams',
    title: 'home.workplaceWellbeing',
    tone: 'blue',
  },
];

const supportIcons = {
  brain:
    'M18 44c-7-1-10-6-8-11-6-4-6-12 0-16 0-6 6-10 11-8 3-6 10-7 14-2 6-3 13 1 13 7 7 2 9 11 4 15 2 6-2 12-9 12h-5l-3 9h-9l-1-8-7 2zM19 15c5 0 7 4 5 8m-6-2c-3 2-4 5-2 8m18-13c4-3 8-1 9 3m-16 13c1-4 5-6 9-5m2 9c-3 0-6 2-7 5',
  briefcase:
    'M8 20h48a3 3 0 0 1 3 3v24a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V23a3 3 0 0 1 3-3zm15 0v-5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5M5 30c15 9 39 9 54 0',
  community:
    'M24 18c0-5 3-9 8-9s8 4 8 9-3 9-8 9-8-4-8-9zM13 48v-4c0-8 8-12 19-12s19 4 19 12v4M14 16c-5 5-5 11 0 11s5-6 0-11zm36 0c-5 5-5 11 0 11s5-6 0-11zM4 46v-5c0-6 5-10 11-10m45 15v-5c0-6-5-10-11-10',
  sprout:
    'M32 53c0-15 3-25 14-32M34 34C32 21 38 10 57 9c-1 15-9 23-23 25zM31 40C27 25 19 19 6 17m24 21C17 39 9 29 6 17',
};

const { photos: heroPhotos, sizes: heroSizes } = heroImages;

const Hero = () => {
  const { t } = useTranslation();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [slide, setSlide] = useState({ current: 0, previous: 0 });
  const [hovered, setHovered] = useState(false);
  const [firstPhotoReady, setFirstPhotoReady] = useState(false);

  useEffect(() => {
    if (reducedMotion || hovered || !firstPhotoReady) return;
    let cancelled = false;
    const timer = window.setInterval(async () => {
      if (document.hidden) return;
      const next = (slide.current + 1) % heroPhotos.length;
      const image = new Image();
      image.fetchPriority = 'low';
      image.sizes = heroSizes;
      image.srcset = heroPhotos[next].srcSet;
      image.src = heroPhotos[next].src;
      try {
        await image.decode();
        if (!cancelled) setSlide({ current: next, previous: slide.current });
      } catch {
        // Keep the current photo on screen if the next one could not be loaded.
      }
    }, 12_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [firstPhotoReady, hovered, reducedMotion, slide]);

  return (
    <HeroSection aria-labelledby="hero-title">
      <HeroCopy>
        <HeroEyebrow>
          {t('home.forNeurodivergentAdults')}
          <br />
          {t('home.byNeurodivergentCounsellors')}
        </HeroEyebrow>
        <h1 id="hero-title">
          {t('home.supportForYourMentalHealth') + ' '}{' '}
          <em>
            <span>{t('home.your')}</span> {' ' + t('home.way')}
            <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 168 25">
              <path d="M3 21C51 2 130-1 165 13" />
            </svg>
          </em>
        </h1>
        <p>{t('home.neuroAffirmingCounsellingAndPracticalSupport')}</p>
        <HeroActions>
          <Action calendar href={consultationLink}>
            {t('siteLayout.bookAFreeConsultation')}
          </Action>
          <Action href="#support" outline>
            {t('home.exploreOurSupport')}
          </Action>
        </HeroActions>
      </HeroCopy>
      <HeroArt onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <svg
          aria-label={t(heroPhotos[reducedMotion ? 0 : slide.current].alt)}
          role="img"
          viewBox="0 0 866 700"
        >
          <defs>
            <clipPath id="hero-crop">
              <path d="M530 0H866V510C702 573 570 620 375 620H276C108 620 23 556 10 422C27 267 169 117 334 111C417 109 473 64 530 0Z" />
            </clipPath>
            <linearGradient id="hero-leaf">
              <stop stopColor="#a9c36d" />
              <stop offset="1" stopColor="#d1ddab" />
            </linearGradient>
          </defs>
          <path
            d="M250 0H548L426 244L10 422C-9 360 4 312 24 234C52 91 135 0 250 0Z"
            fill="url(#hero-leaf)"
          />
          {heroPhotos.map(({ src, srcSet }, index) => {
            const first = index === 0;
            if (!first && (reducedMotion || (index !== slide.current && index !== slide.previous)))
              return null;
            return (
              <foreignObject clipPath="url(#hero-crop)" height="620" key={src} width="866">
                <img
                  alt=""
                  data-visible={index === (reducedMotion ? 0 : slide.current)}
                  fetchPriority={first ? 'high' : 'low'}
                  height="620"
                  onError={first ? () => setFirstPhotoReady(true) : undefined}
                  onLoad={first ? () => setFirstPhotoReady(true) : undefined}
                  sizes={heroSizes}
                  src={src}
                  srcSet={srcSet}
                  width="866"
                />
              </foreignObject>
            );
          })}
          <path d="M866 442V700C743 634 588 613 444 617C635 598 742 491 866 442Z" fill="#9bbdd7" />
        </svg>
      </HeroArt>
    </HeroSection>
  );
};

const Pillars = () => {
  const { t } = useTranslation();
  return (
    <PillarsGrid>
      {pillars.map(({ href, icon, text, title, tone }) => (
        <PillarLink
          hash={href.split('#')[1]}
          key={title}
          to={href.split('#')[0] || routePaths.home}
        >
          <PillarIcon tone={tone}>
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.6"
              viewBox="0 0 64 58"
            >
              <path d={supportIcons[icon]} />
            </svg>
          </PillarIcon>
          <h2>{t(title)}</h2>
          <p>{t(text)}</p>
        </PillarLink>
      ))}
    </PillarsGrid>
  );
};

type Quote = { author: string; source?: string; text: string };

const RotatingQuote = () => {
  const { t } = useTranslation();
  const quotes = t('quotes.entries', { returnObjects: true }) as Quote[];
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setIndex(current => (current + 1) % quotes.length);
    }, 5_000);
    return () => window.clearInterval(timer);
  }, [hovered, quotes.length]);

  return (
    <WelcomeQuote
      aria-label={t('quotes.label')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="region"
    >
      <WelcomeQuoteSlides aria-live="off">
        {quotes.map((quote, position) => (
          <figure aria-hidden={position !== index % quotes.length} key={quote.text}>
            <blockquote>“{quote.text}”</blockquote>
            <figcaption>
              {quote.author}
              {quote.source && (
                <>
                  {', '}
                  <cite>{quote.source}</cite>
                </>
              )}
            </figcaption>
          </figure>
        ))}
      </WelcomeQuoteSlides>
    </WelcomeQuote>
  );
};

const Welcome = () => {
  const { t } = useTranslation();
  return (
    <WelcomeSection aria-labelledby="welcome-title">
      <WelcomeSplit>
        <div>
          <WelcomeHeading id="welcome-title">{t('home.aSpaceWhereYouCanBe')}</WelcomeHeading>
          <p>{t('home.whetherYouReSeekingSupportAfter')}</p>
          <Action href="#about">{t('home.aboutAuthenticallyUs')}</Action>
        </div>
        <RotatingQuote />
      </WelcomeSplit>
    </WelcomeSection>
  );
};

const Support = () => {
  const { t } = useTranslation();
  return (
    <ContentSection aria-labelledby="support-title" id="support">
      <h2 id="support-title">{t('home.supportThatFitsYou')}</h2>
      <p>{t('home.exploreCounsellingAndPracticalSupportOnline')}</p>
      <SupportGrid>
        <DetailCard id="therapy">
          <Psychology aria-hidden="true" />
          <h3>{t('home.neuroAffirmingTherapy')}</h3>
          <p>{t('home.workWithAQualifiedCounsellorTo')}</p>
          <TextLink to={routePaths.therapy}>{t('home.readAboutTheTherapyApproaches')}</TextLink>
        </DetailCard>
        <DetailCard id="practical">
          <WorkOutlined aria-hidden="true" />
          <h3>{t('home.practicalSupport')}</h3>
          <p>{t('home.exploreWhatADiagnosisOrSelf')}</p>
          <TextLink to={routePaths.whatWeDo}>{t('home.seeSessionOptionsAndFees')}</TextLink>
        </DetailCard>
      </SupportGrid>
    </ContentSection>
  );
};

const About = () => {
  const { t } = useTranslation();
  return (
    <AboutSection aria-labelledby="about-title" id="about">
      <ContentSplit>
        <div>
          <h2 id="about-title">{t('home.aboutAuthenticallyUs')}</h2>
          <p>{t('home.weReACommunityInterestCompany')}</p>
        </div>
        <AboutCard id="founders">
          <h3>{t('home.meetCarolynAndSarah')}</h3>
          <p>{t('home.coFoundersCarolynLeyAndSarah')}</p>
          <TextLink to={routePaths.whoWeAre}>{t('home.readTheFoundersStories')}</TextLink>
        </AboutCard>
      </ContentSplit>
    </AboutSection>
  );
};

const Resources = () => {
  const { t } = useTranslation();
  return (
    <SplitSection aria-labelledby="resources-title" id="resources">
      <div>
        <h2 id="resources-title">{t('home.resourcesForEverydayLife')}</h2>
        <p>{t('home.browseTheFreeGuidesOnWinding')}</p>
        <Action href={routePaths.resources} outline>
          {t('home.exploreTheResourceHub')}
        </Action>
      </div>
      <DetailCard id="community">
        <Groups aria-hidden="true" />
        <h3>{t('home.stayConnected')}</h3>
        <p>{t('home.signUpForTheAuthenticallyUs')}</p>
        <TextLink hash="newsletter" to={routePaths.resources}>
          {t('newsletter.homeLink')}
        </TextLink>
      </DetailCard>
    </SplitSection>
  );
};

export const Home = () => (
  <>
    <Hero />
    <Pillars />
    <Welcome />
    <Support />
    <About />
    <Resources />
  </>
);
