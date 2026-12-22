import { formatMinutes } from '../placement/hours';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export const parseWorkMinutes = (contact: string, admin: string) => {
  const contactMinutes = Number(contact);
  const adminMinutes = Number(admin);
  const total = contactMinutes + adminMinutes;
  const valid =
    contact.trim() !== '' &&
    admin.trim() !== '' &&
    [contactMinutes, adminMinutes].every(value => Number.isInteger(value) && value >= 0) &&
    total > 0 &&
    total <= 1440;
  return { adminMinutes, contactMinutes, total, valid };
};
export const WorkMinutesFields = ({
  admin,
  busy,
  changeAdmin,
  changeContact,
  contact,
}: {
  admin: string;
  busy: boolean;
  changeAdmin: (value: string) => void;
  changeContact: (value: string) => void;
  contact: string;
}) => {
  const { total, valid } = parseWorkMinutes(contact, admin);
  return (
    <Stack spacing={1.5}>
      <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1.5}>
        <TextField
          fullWidth
          label="Contact minutes"
          type="number"
          value={contact}
          disabled={busy}
          onChange={e => changeContact(e.target.value)}
          slotProps={{ htmlInput: { max: 1440, min: 0, step: 1 } }}
        />
        <TextField
          fullWidth
          label="Admin minutes"
          type="number"
          value={admin}
          disabled={busy}
          onChange={e => changeAdmin(e.target.value)}
          slotProps={{ htmlInput: { max: 1440, min: 0, step: 1 } }}
        />
      </Stack>
      {valid ? (
        <Typography sx={{ fontWeight: 700 }}>Total worked: {formatMinutes(total)}</Typography>
      ) : (
        <Alert severity="warning">Enter whole minutes totalling between 1 and 1440 minutes.</Alert>
      )}
    </Stack>
  );
};
