import { HeroQuote, HeroQuoteSlides } from '../../theme/homeStyles';
import { useRotation } from './useRotation';
import { useTranslation } from 'react-i18next';

type Quote = { author: string; source?: string; text: string };

export const RotatingQuote = () => {
  const { t } = useTranslation();
  const quotes = t('quotes.entries', { returnObjects: true }) as Quote[];
  const { index, setHovered } = useRotation(quotes.length, 5_000);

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
