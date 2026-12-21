import { PracticeLocationMap } from '../../components/PracticeLocationMap';
import { useBusinessDetails } from '../../queries/businessQueries';
import { routePaths } from '../../routes/routePaths';
import { practiceDirectionsHref } from '../../services/businessDetails';
import { DetailBlock, DetailCard, SupportGrid } from '../../theme/contentStyles';
import { LocationPhotoCard } from './LocationPhotoCard';
import DirectionsOutlined from '@mui/icons-material/DirectionsOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const WhereWeAre = () => {
  const { t } = useTranslation();
  const details = useBusinessDetails();

  return (
    <>
      <DetailCard component="section">
        <Box
          sx={{
            alignItems: 'center',
            display: 'grid',
            gap: { md: 4, xs: 3 },
            gridTemplateColumns: { md: 'minmax(0, 2fr) minmax(0, 3fr)', xs: '1fr' },
          }}
        >
          <Stack spacing={2}>
            <h2>{t('whereWeAre.findUs')}</h2>
            <Box component="address" sx={{ fontStyle: 'normal', lineHeight: 1.6 }}>
              <strong>{details.name}</strong>
              <br />
              {details.addressLine1}
              <br />
              {details.addressLine2}
            </Box>
            <Box sx={{ lineHeight: 1.6 }}>{t('whereWeAre.intro')}</Box>
            <Stack
              direction={{ sm: 'row', xs: 'column' }}
              spacing={1}
              useFlexGap
              sx={{ flexWrap: 'wrap' }}
            >
              <Button
                component="a"
                href={practiceDirectionsHref(details)}
                rel="noopener noreferrer"
                startIcon={<DirectionsOutlined />}
                target="_blank"
                variant="contained"
              >
                {t('contactPage.directions')}
              </Button>
              <Button component={Link} to={routePaths.contact} variant="outlined">
                {t('whereWeAre.contactUs')}
              </Button>
            </Stack>
          </Stack>
          <PracticeLocationMap details={details} sx={{ height: { md: 360, xs: 280 } }} />
        </Box>
      </DetailCard>

      <DetailBlock component="section">
        <h2>{t('whereWeAre.gettingHere')}</h2>
        <SupportGrid>
          <LocationPhotoCard
            alt={t('whereWeAre.woodburyAlt')}
            height={720}
            src="/images/location/approach-woodbury-lane.jpg"
            title={t('whereWeAre.fromWoodbury')}
            width={960}
          >
            {t('whereWeAre.woodburyDirections')}
          </LocationPhotoCard>
          <LocationPhotoCard
            alt={t('whereWeAre.nortonAlt')}
            height={720}
            src="/images/location/approach-church-lane.jpg"
            title={t('whereWeAre.fromNorton')}
            width={960}
          >
            {t('whereWeAre.nortonDirections')}
          </LocationPhotoCard>
        </SupportGrid>
      </DetailBlock>

      <DetailBlock component="section">
        <h2>{t('whereWeAre.whenYouArrive')}</h2>
        <SupportGrid
          sx={{ gridTemplateColumns: { md: 'minmax(0, 9fr) minmax(0, 16fr)', xs: '1fr' } }}
        >
          <LocationPhotoCard
            alt={t('whereWeAre.signAlt')}
            height={800}
            src="/images/location/court-farm-sign.jpg"
            title={t('whereWeAre.courtFarmSign')}
            width={600}
          >
            {t('whereWeAre.entrance')}
          </LocationPhotoCard>
          <LocationPhotoCard
            alt={t('whereWeAre.officeAlt')}
            height={780}
            src="/images/page-headers/where-we-are-office-front-1040.jpg"
            title={t('whereWeAre.coachHouse')}
            width={1040}
          >
            {t('whereWeAre.parking')}
          </LocationPhotoCard>
        </SupportGrid>
        <Button component={Link} sx={{ mt: 2 }} to={routePaths.accessibility} variant="outlined">
          {t('detailPages.accessAndParkingInformation')}
        </Button>
      </DetailBlock>
    </>
  );
};
