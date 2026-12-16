import { Action } from '../../components/Action';
import heroImages from '../../hero-images.json';
import { consultationLink } from '../../site';
import { HeroActions, HeroArt, HeroCopy, HeroEyebrow, HeroSection } from '../../theme/homeStyles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const { photos: heroPhotos, sizes: heroSizes } = heroImages;

export const Hero = () => {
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
    }, 8_000);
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
