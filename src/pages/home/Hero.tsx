import { Action } from '../../components/Action';
import heroImages from '../../hero-images.json';
import { routePaths } from '../../routes/routePaths';
import { consultationLink } from '../../site';
import { useAccessibilityPreferences } from '../../theme/AccessibilityPreferences';
import { HeroActions, HeroArt, HeroCopy, HeroEyebrow, HeroSection } from '../../theme/homeStyles';
import { RotatingQuote } from './RotatingQuote';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const { photos: heroPhotos, sizes: heroSizes } = heroImages;

export const Hero = () => {
  const { t } = useTranslation();
  const { paused, systemReduced: reducedMotion } = useAccessibilityPreferences();
  const [slide, setSlide] = useState({ current: 0, previous: 0 });
  const [hovered, setHovered] = useState(false);
  const [firstPhotoReady, setFirstPhotoReady] = useState(false);

  useEffect(() => {
    if (paused || hovered || !firstPhotoReady) return;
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
    }, 8_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [firstPhotoReady, hovered, paused, slide]);

  return (
    <HeroSection aria-labelledby="hero-title">
      <HeroCopy>
        <HeroEyebrow>
          {t('home.forNeurodivergentAdults')}
          <br />
          {t('home.byNeurodivergentCounsellors')}
        </HeroEyebrow>
        <h1 id="hero-title">
          {t('home.supportForYourMentalHealth')}{' '}
          <em>
            {t('home.your')} {t('home.way')}
          </em>
        </h1>
        <p>{t('home.neuroAffirmingCounsellingAndPracticalSupport')}</p>
        <HeroActions>
          <Action calendar href={consultationLink}>
            {t('siteLayout.bookADiscoveryCall')}
          </Action>
          <Action href={routePaths.whatWeDo} outline>
            {t('home.exploreOurSupport')}
          </Action>
        </HeroActions>
      </HeroCopy>
      <HeroArt onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        {heroPhotos.map(({ alt, src, srcSet }, index) => {
          const first = index === 0;
          const visible = index === (reducedMotion ? 0 : slide.current);
          if (!first && (reducedMotion || (index !== slide.current && index !== slide.previous)))
            return null;
          return (
            <img
              alt={visible ? t(alt) : ''}
              aria-hidden={!visible}
              data-visible={visible}
              fetchPriority={first ? 'high' : 'low'}
              height="944"
              key={src}
              onError={first ? () => setFirstPhotoReady(true) : undefined}
              onLoad={first ? () => setFirstPhotoReady(true) : undefined}
              sizes={heroSizes}
              src={src}
              srcSet={srcSet}
              width="1320"
            />
          );
        })}
        <RotatingQuote />
      </HeroArt>
    </HeroSection>
  );
};
