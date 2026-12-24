import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export type AdminCredentials = { factor: string; password: string };
export const emptyAdminCredentials: AdminCredentials = { factor: '', password: '' };
export const readyAdminCredentials = ({ factor, password }: AdminCredentials) =>
  Boolean(password && /^\d{6}$/.test(factor));

export const AdminVerificationFields = ({
  busy,
  credentials,
  onChange,
}: {
  busy: boolean;
  credentials: AdminCredentials;
  onChange: (next: AdminCredentials) => void;
}) => (
  <Stack spacing={1.5} sx={{ mt: 2 }}>
    <Typography color="text.secondary" variant="body2">
      Confirm this change with your own password and a fresh authenticator code.
    </Typography>
    <TextField
      autoComplete="current-password"
      disabled={busy}
      label="Your password"
      onChange={event => onChange({ ...credentials, password: event.target.value })}
      type="password"
      value={credentials.password}
    />
    <TextField
      autoComplete="one-time-code"
      disabled={busy}
      label="Authenticator code"
      onChange={event => onChange({ ...credentials, factor: event.target.value })}
      slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6 } }}
      value={credentials.factor}
    />
  </Stack>
);
