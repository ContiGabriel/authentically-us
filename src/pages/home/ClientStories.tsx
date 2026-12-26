import { routePaths } from '../../routes/routePaths';
import { ContentSplit, HeroQuoteSlides, TextLink } from '../../theme/homeStyles';
import { brand } from '../../theme/tokens';
import { feedback } from '../details/Testimonials';
import { useRotation } from './useRotation';
import { useTranslation } from 'react-i18next';

export const ClientStories = () => {
  const { t } = useTranslation();
  const { index, reducedMotion, setHovered, setPaused } = useRotation(feedback.length, 10_000);
  return (
    <section
      style={{ background: brand.tint }}
      aria-labelledby="stories-title"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onBlur={() => setPaused(false)}
      onFocus={event => {
        if (event.target.matches(':focus-visible')) setPaused(true);
      }}
    >
      <ContentSplit>
        <div>
          <h2 id="stories-title">{t('routes.testimonials')}</h2>
          <TextLink to={routePaths.testimonials}>{t('testimonials.readAll')}</TextLink>
        </div>
        <HeroQuoteSlides
          aria-live="off"
          sx={{
            '& figcaption': { color: brand.muted, fontSize: '.95rem', mt: 1.5 },
            '& figure': { alignSelf: 'start' },
            '& h3': { color: brand.teal, fontFamily: brand.serif },
            '& p': { lineHeight: 1.65 },

            ...(reducedMotion && {
              '& figure, & figure[aria-hidden="true"]': { transform: 'none', transition: 'none' },
            }),
          }}
        >
          {feedback.map(({ quote, service }, position) => (
            <figure key={quote} aria-hidden={position !== index}>
              <h3>{t(`testimonials.headings.${quote}`)}</h3>
              <p>{t(`testimonials.${quote}`)}</p>
              <figcaption>{t(`testimonials.${service}`)}</figcaption>
            </figure>
          ))}
        </HeroQuoteSlides>
      </ContentSplit>
    </section>
  );
};
