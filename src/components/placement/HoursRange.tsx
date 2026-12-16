import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import type { ReportRange } from '../../services/practitionerPortal';

export const HoursRange = ({
  change,
  range,
}: {
  change: (range: ReportRange) => void;
  range: ReportRange;
}) => (
  <Stack
    component="form"
    direction={{ sm: 'row', xs: 'column' }}
    spacing={1.5}
    sx={{ alignItems: { sm: 'center' } }}
    onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      change({ from: String(fields.get('from')), to: String(fields.get('to')) });
    }}
  >
    <TextField
      defaultValue={range.from}
      label="From"
      name="from"
      required
      type="date"
      slotProps={{ inputLabel: { shrink: true } }}
    />
    <TextField
      defaultValue={range.to}
      label="To"
      name="to"
      required
      type="date"
      slotProps={{ inputLabel: { shrink: true } }}
    />
    <Button type="submit" variant="outlined">
      Apply dates
    </Button>
  </Stack>
);
