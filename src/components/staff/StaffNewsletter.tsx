import { PortalCard } from './StaffPanel';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useTranslation } from 'react-i18next';

export const StaffNewsletter = ({ subscriberCount }: { subscriberCount: number }) => {
  const { t } = useTranslation();
  return (
    <PortalCard aria-labelledby="newsletter-subscribers-title">
      <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
        <h2 id="newsletter-subscribers-title">{t('newsletter.staffTitle')}</h2>
        <p>{t('newsletter.staffCount', { count: subscriberCount })}</p>
        {subscriberCount > 0 && (
          <Button
            component="a"
            href="/api/staff?view=newsletter"
            sx={{ textTransform: 'none' }}
            variant="outlined"
          >
            {t('newsletter.exportCsv')}
          </Button>
        )}
      </Stack>
    </PortalCard>
  );
};
