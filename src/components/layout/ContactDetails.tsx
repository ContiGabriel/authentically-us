import { useBusinessDetails } from '../../queries/businessQueries';
import { emailHref, telephoneHref } from '../../services/businessDetails';
import { ContactAddress } from '../../theme/contentStyles';
import MailOutlineIcon from '@mui/icons-material/MailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';

export const ContactDetails = () => {
  const practiceContact = useBusinessDetails();
  return (
    <ContactAddress>
      <a href={emailHref(practiceContact.email)}>
        <MailOutlineIcon aria-hidden="true" />
        {practiceContact.email}
      </a>
      <a href={telephoneHref(practiceContact.phone)}>
        <PhoneOutlinedIcon aria-hidden="true" />
        {practiceContact.phone}
      </a>
      <span>
        <PlaceOutlinedIcon aria-hidden="true" />
        {practiceContact.addressLine1}
        <br />
        {practiceContact.addressLine2}
      </span>
    </ContactAddress>
  );
};
