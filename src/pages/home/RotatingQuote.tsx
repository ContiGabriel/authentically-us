import { HeroQuote, HeroQuoteSlides } from '../../theme/homeStyles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

type Quote = { author: string; source?: string; text: string };

export const RotatingQuote = () => {
  const { t } = useTranslation();
  const quotes = t('quotes.entries', { returnObjects: true }) as Quote[];
  const [index, setIndex] = useState(0);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setIndex(current => (current + 1) % quotes.length);
    }, 5_000);
    return () => window.clearInterval(timer);
  }, [hovered, quotes.length, reducedMotion]);

  return (
    <HeroQuote
      aria-label={t('quotes.label')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="region"
    >
      <HeroQuoteSlides aria-live="off">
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
      </HeroQuoteSlides>
    </HeroQuote>
  );
};
