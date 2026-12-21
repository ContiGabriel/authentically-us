import { brand } from '../../theme/tokens';
import MoreVert from '@mui/icons-material/MoreVert';
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined';
import PersonOutline from '@mui/icons-material/PersonOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId, useState } from 'react';
import type { DiscoveryCall } from '../../services/discoveryCalls';
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'Europe/London' });
const time = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: 'Europe/London' });
const statuses = {
  attended: 'Attended',
  'awaiting-attendance': 'Awaiting attendance',
  cancelled: 'Cancelled',
  'did-not-attend': 'Did not attend',
  upcoming: 'Upcoming',
} as const;

export const DiscoveryCallCard = ({
  accountId,
  busy,
  onAssign,
  onClaim,
  onDetails,
  onUnassign,
  row,
}: {
  accountId: string;
  busy: boolean;
  onAssign: () => void;
  onClaim: () => void;
  onDetails: () => void;
  onUnassign: () => void;
  row: DiscoveryCall;
}) => {
  const mine = row.practitioner === accountId;
  const editable = row.status === 'upcoming';
  const assignee = row.practitionerName ?? 'Unassigned';
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const menuId = useId();
  const open = Boolean(anchor);
  return (
    <Paper
      variant="outlined"
      sx={{
        bgcolor: mine ? brand.tint : brand.surface,
        borderColor: mine ? brand.accountAvatarBorder : 'divider',
        borderRadius: 2,
        p: { sm: 2.5, xs: 2 },
      }}
    >
      <Stack spacing={1.5}>
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={1}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Box>
            <Typography component="h2" variant="h6" sx={{ fontWeight: 750 }}>
              {row.patient}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {date.format(new Date(row.starts))}
            </Typography>
          </Box>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ alignItems: 'center', flexWrap: 'wrap' }}
          >
            <Chip
              size="small"
              label={statuses[row.status]}
              color={
                row.status === 'attended'
                  ? 'success'
                  : row.status === 'awaiting-attendance'
                    ? 'warning'
                    : 'default'
              }
              variant="outlined"
            />
            {editable && (
              <IconButton
                aria-label={`Assignment options for ${row.patient}`}
                aria-controls={open ? menuId : undefined}
                aria-expanded={open}
                aria-haspopup="menu"
                disabled={busy}
                onClick={event => setAnchor(event.currentTarget)}
                sx={{ ml: 'auto' }}
              >
                <MoreVert />
              </IconButton>
            )}
            <Menu
              anchorEl={anchor}
              open={open && editable}
              onClose={() => setAnchor(null)}
              slotProps={{ list: { 'aria-label': 'Assignment options', id: menuId } }}
            >
              <MenuItem
                disabled={!editable || busy}
                onClick={() => {
                  setAnchor(null);
                  onAssign();
                }}
              >
                Assign practitioner
              </MenuItem>
              <MenuItem
                disabled={!editable || !row.practitioner || busy}
                onClick={() => {
                  setAnchor(null);
                  onUnassign();
                }}
              >
                Unassign
              </MenuItem>
            </Menu>
          </Stack>
        </Stack>
        <Box
          sx={{
            alignItems: 'center',
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { sm: '1fr 1fr', xs: '1fr' },
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <ScheduleOutlined color="primary" fontSize="small" />
            <Box>
              <Typography>
                {time.format(new Date(row.starts))} – {time.format(new Date(row.ends))}
              </Typography>
              <Typography color="text.secondary" variant="body2">
                {row.contactMinutes} min call · {row.adminMinutes} min admin
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <PersonOutline color="primary" fontSize="small" />
            <Box>
              <Typography color="text.secondary" variant="body2">
                Assigned practitioner
              </Typography>
              <Typography sx={{ fontWeight: 650 }}>
                {assignee}
                {mine ? ' (you)' : ''}
              </Typography>
              {row.legacyAssignment && (
                <Typography color="warning.main" variant="body2">
                  Previous internal assignment: {row.legacyAssignment}. Assign the practitioner in
                  Cliniko.
                </Typography>
              )}
            </Box>
          </Stack>
        </Box>
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={1}
          sx={{ justifyContent: 'flex-end' }}
        >
          {mine && row.status !== 'cancelled' && (
            <Button startIcon={<PhoneOutlined />} variant="outlined" onClick={onDetails}>
              Call details
            </Button>
          )}

          {editable && !row.practitioner && (
            <Button
              disabled={busy}
              variant="contained"
              startIcon={<PersonAddAlt1Outlined />}
              onClick={onClaim}
            >
              Assign to me
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
};
