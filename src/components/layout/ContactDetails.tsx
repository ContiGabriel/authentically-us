import { practiceContact } from '../../site';
import { ContactAddress } from '../../theme/contentStyles';
import MailOutlineIcon from '@mui/icons-material/MailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { useTranslation } from 'react-i18next';

export const ContactDetails = () => {
  const { t } = useTranslation();
  return (
    <ContactAddress>
      <a href={practiceContact.emailHref}>
        <MailOutlineIcon aria-hidden="true" />
        {practiceContact.email}
      </a>
      <a href={practiceContact.phoneHref}>
        <PhoneOutlinedIcon aria-hidden="true" />
        {practiceContact.phone}
      </a>
      <span>
        <PlaceOutlinedIcon aria-hidden="true" />
        {t('detailPages.theCoachHouseUnits12')}
        <br />
        {t('detailPages.churchLaneNortonWorcesterWr52ps')}
      </span>
    </ContactAddress>
  );
};
