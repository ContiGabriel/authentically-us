import { brand } from '../../../theme/tokens';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import InboxOutlined from '@mui/icons-material/InboxOutlined';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useTranslation } from 'react-i18next';

export type InboxView = 'pending' | 'handled';

export const ContactInboxTabs = ({
  id,
  onChange,
  pendingCount,
  view,
}: {
  id: string;
  onChange: (view: InboxView) => void;
  pendingCount: number;
  view: InboxView;
}) => {
  const { t } = useTranslation();
  return (
    <Tabs
      aria-label={t('staffPortal.contactMessages')}
      onChange={(_, value: InboxView) => onChange(value)}
      value={view}
      sx={{
        '& .MuiTab-root': {
          flex: '0 1 auto',
          fontWeight: 700,
          minHeight: '3.5rem',
          minWidth: 0,
          px: { sm: 2, xs: 1.25 },
          textTransform: 'none',
        },
        bgcolor: brand.aboutSurface,
        borderBottom: `1px solid ${brand.border}`,
        flexShrink: 0,
        px: { sm: 1.5, xs: 0.5 },
      }}
    >
      <Tab
        aria-controls={`${id}-records`}
        id={`${id}-pending`}
        label={
          <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
            <InboxOutlined fontSize="small" />
            {t('staffPortal.pendingMessages')}
            <Box
              component="span"
              sx={{
                alignItems: 'center',
                bgcolor: brand.practitionerAdminSurface,
                borderRadius: 999,
                color: brand.action,
                display: 'inline-flex',
                fontSize: '.75rem',
                fontVariantNumeric: 'tabular-nums',
                fontWeight: 750,
                height: '1.35rem',
                justifyContent: 'center',
                lineHeight: 1,
                minWidth: '1.35rem',
                px: 0.5,
              }}
            >
              {pendingCount >= 50 ? '50+' : pendingCount}
            </Box>
          </Stack>
        }
        value="pending"
      />
      <Tab
        aria-controls={`${id}-records`}
        icon={<HistoryOutlined fontSize="small" />}
        iconPosition="start"
        id={`${id}-handled`}
        label={t('staffPortal.handledMessages')}
        value="handled"
      />
    </Tabs>
  );
};
