import { Action } from '../../components/Action';
import {
  WelcomeHeading,
  WelcomeQuote,
  WelcomeQuoteSlides,
  WelcomeSection,
  WelcomeSplit,
} from '../../theme/homeStyles';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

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

export const Welcome = () => {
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
