import { type DiscoveryCall, type DiscoveryPractitioner } from '../../services/discoveryCalls';
import { brand } from '../../theme/tokens';
import { discoveryDateTime } from './discovery/discoveryCallPresentation';
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

export const DiscoveryAssignmentDialog = ({
  accountId,
  busy,
  error,
  onClose,
  onSave,
  practitioners,
  row,
}: {
  accountId: string;
  busy: boolean;
  error?: string;
  onClose: () => void;
  onSave: (id: string) => void;
  practitioners: DiscoveryPractitioner[];
  row: DiscoveryCall;
}) => {
  const [selected, setSelected] = useState(
    row.practitioner ??
      (practitioners.some(person => person.id === row.legacyPractitioner)
        ? row.legacyPractitioner
        : null) ??
      '',
  );
  const available = row.status === 'upcoming';
  return (
    <Dialog
      open
      fullWidth
      maxWidth="xs"
      onClose={() => {
        if (!busy) onClose();
      }}
      slotProps={{ paper: { sx: { backgroundImage: 'none', borderRadius: '1.25rem' } } }}
    >
      <DialogTitle
        sx={{ bgcolor: brand.tint, borderBottom: `1px solid ${brand.border}`, color: brand.teal }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <PersonAddAlt1Outlined />
          <Box>Assign discovery call</Box>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ '&&': { p: { sm: 3, xs: 2 } } }}>
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ borderColor: brand.border, borderRadius: 1.5, p: 1.5 }}>
            <Typography sx={{ color: brand.teal, fontWeight: 750, overflowWrap: 'anywhere' }}>
              {row.patient}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {discoveryDateTime.format(new Date(row.starts))}
            </Typography>
          </Paper>
          <Typography color="text.secondary">
            Choose who will manage the call. The appointment will move to their Cliniko calendar.
          </Typography>
          <TextField
            select
            fullWidth
            label="Assigned practitioner"
            value={selected}
            disabled={busy}
            onChange={event => setSelected(event.target.value)}
          >
            <MenuItem value="" disabled>
              Choose a practitioner
            </MenuItem>
            {row.practitioner && !practitioners.some(person => person.id === row.practitioner) && (
              <MenuItem value={row.practitioner} disabled>
                {row.practitionerName ?? 'Former practitioner'}
              </MenuItem>
            )}
            {practitioners.map(person => (
              <MenuItem key={person.id} value={person.id} disabled={!available}>
                {person.name}
                {person.id === accountId ? ' (you)' : ''}
              </MenuItem>
            ))}
          </TextField>
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ borderTop: `1px solid ${brand.border}`, p: 1.5 }}>
        <Button disabled={busy} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={busy || !selected || !available || selected === row.practitioner}
          onClick={() => onSave(selected)}
        >
          Save assignment
        </Button>
      </DialogActions>
    </Dialog>
  );
};
