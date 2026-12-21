import { practiceAddress, type BusinessDetails } from '../services/businessDetails';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import type { SxProps, Theme } from '@mui/material/styles';

export const PracticeLocationMap = ({
  details,
  sx = [],
}: {
  details: BusinessDetails;
  sx?: SxProps<Theme>;
}) => {
  const { t } = useTranslation();
  const mapUrl =
    'https://maps.google.com/maps?output=embed&q=' +
    encodeURIComponent(details.name + ', ' + practiceAddress(details));

  return (
    <Box
      component="iframe"
      loading="lazy"
      referrerPolicy="no-referrer"
      src={mapUrl}
      sx={[
        {
          border: 0,
          borderRadius: 2,
          display: 'block',
          height: { sm: 300, xs: 250 },
          width: '100%',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      title={t('contactPage.locationMap')}
    />
  );
};
