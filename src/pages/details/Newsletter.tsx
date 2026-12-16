import { NewsletterForm } from '../../components/NewsletterForm';
import { SignupCard } from '../../theme/contentStyles';
import { useTranslation } from 'react-i18next';

export const Newsletter = () => {
  const { t } = useTranslation();
  return (
    <SignupCard
      aria-labelledby="newsletter-title"
      component="section"
      id="newsletter"
      sx={{
        alignItems: 'start',
        display: 'grid',
        gap: { md: 4, xs: 2.5 },
        gridTemplateColumns: { md: 'minmax(0, 1fr) minmax(0, 31rem)', xs: 'minmax(0, 1fr)' },
        scrollMarginTop: '7rem',
      }}
    >
      <div>
        <h2 id="newsletter-title">{t('detailPages.stayConnected')}</h2>
        <p>{t('newsletter.intro')}</p>
      </div>
      <NewsletterForm />
    </SignupCard>
  );
};
