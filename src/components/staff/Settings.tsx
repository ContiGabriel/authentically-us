import { useBookingConfigQuery } from '../../queries/bookingQueries';
import { BusinessSettings } from './BusinessSettings';
import { ClinikoSettings } from './ClinikoSettings';
import BusinessOutlined from '@mui/icons-material/BusinessOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useId, useState } from 'react';

export const Settings = () => {
  const config = useBookingConfigQuery();
  const [section, setSection] = useState<'business' | 'cliniko'>(() =>
    config.data?.configured ? 'business' : 'cliniko',
  );
  const id = useId();
  return (
    <Stack spacing={3}>
      <Tabs
        aria-label="Settings sections"
        value={section}
        onChange={(_, value: 'business' | 'cliniko') => setSection(value)}
        variant="fullWidth"
      >
        <Tab
          value="business"
          id={id + '-business'}
          aria-controls={id + '-panel'}
          icon={<BusinessOutlined />}
          iconPosition="start"
          label="Business details"
        />
        <Tab
          value="cliniko"
          id={id + '-cliniko'}
          aria-controls={id + '-panel'}
          icon={<LinkOutlined />}
          iconPosition="start"
          label="Cliniko"
        />
      </Tabs>
      <Stack role="tabpanel" id={id + '-panel'} aria-labelledby={id + '-' + section}>
        {section === 'business' ? <BusinessSettings /> : <ClinikoSettings />}
      </Stack>
    </Stack>
  );
};
