import { nameInitials } from '../../services/nameInitials';
import { portalSplitScrollSx, portalSplitWide } from '../../theme/portalSplitStyles';
import { brand } from '../../theme/tokens';
import {
  discoveryAssignee,
  discoveryDate,
  discoveryStatusColour,
  discoveryStatuses,
  discoveryTime,
} from './discovery/discoveryCallPresentation';
import ArrowBack from '@mui/icons-material/ArrowBack';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import MoreVert from '@mui/icons-material/MoreVert';
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined';
import PersonOutline from '@mui/icons-material/PersonOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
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
import type { RefObject } from 'react';

export const DiscoveryCallCard = ({
  accountId,
  busy,
  headingRef,
  onAssign,
  onBack,
  onClaim,
  onDetails,
  onUnassign,
  row,
}: {
  accountId: string;
  busy: boolean;
  headingRef?: RefObject<HTMLHeadingElement | null>;
  onAssign: () => void;
  onBack?: () => void;
  onClaim: () => void;
  onDetails: () => void;
  onUnassign: () => void;
  row: DiscoveryCall;
}) => {
  const mine = row.practitioner === accountId;
  const editable = row.status === 'upcoming';
  const showDetails = mine && row.status !== 'cancelled';
  const canClaim = editable && !row.practitioner;
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const menuId = useId();
  const open = Boolean(anchor);
  return (
    <Box
      component="article"
      aria-label="Discovery call summary"
      sx={{ display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0, minWidth: 0 }}
    >
      <Box
        sx={{ borderBottom: `1px solid ${brand.border}`, flexShrink: 0, p: { sm: 2.5, xs: 1.75 } }}
      >
        {onBack && (
          <Button
            onClick={onBack}
            startIcon={<ArrowBack />}
            sx={{ mb: 1.5, [portalSplitWide]: { display: 'none' }, textTransform: 'none' }}
          >
            Back to discovery calls
          </Button>
        )}
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
          <Avatar
            aria-hidden
            sx={{
              bgcolor: brand.tint,
              color: brand.teal,
              flexShrink: 0,
              fontSize: '1rem',
              fontWeight: 750,
              height: '2.75rem',
              width: '2.75rem',
            }}
          >
            {nameInitials(row.patient)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              component="h2"
              ref={headingRef}
              tabIndex={headingRef ? -1 : undefined}
              sx={{
                color: brand.teal,
                fontSize: '1.3rem',
                fontWeight: 750,
                overflowWrap: 'anywhere',
              }}
            >
              {row.patient}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
          <Chip
            color={discoveryStatusColour(row.status)}
            label={discoveryStatuses[row.status]}
            size="small"
            variant="outlined"
          />
          {canClaim && <Chip color="primary" label="Unassigned" size="small" variant="outlined" />}
        </Stack>
      </Box>
      <Box
        role="region"
        aria-label="Appointment and assignment information"
        tabIndex={0}
        sx={{ ...portalSplitScrollSx, flex: '1 1 auto', p: { sm: 2.5, xs: 1.75 } }}
      >
        <Typography component="h3" sx={{ color: brand.teal, fontWeight: 750, mb: 1.25 }}>
          Appointment
        </Typography>
        <Paper variant="outlined" sx={{ borderColor: brand.border, borderRadius: 1.5, p: 1.75 }}>
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
              <CalendarMonthOutlined sx={{ color: brand.teal, flexShrink: 0 }} />
              <Typography sx={{ color: brand.teal, fontWeight: 700 }}>
                {discoveryDate.format(new Date(row.starts))}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
              <ScheduleOutlined sx={{ color: brand.teal, flexShrink: 0 }} />
              <Box>
                <Typography sx={{ fontWeight: 700 }}>
                  {discoveryTime.format(new Date(row.starts))} –{' '}
                  {discoveryTime.format(new Date(row.ends))}
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  {row.contactMinutes} min call · {row.adminMinutes} min admin
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </Paper>
        <Typography component="h3" sx={{ color: brand.teal, fontWeight: 750, mb: 1.25, mt: 2.5 }}>
          Assignment
        </Typography>
        <Paper
          variant="outlined"
          sx={{
            bgcolor: mine ? brand.tint : brand.surface,
            borderColor: mine ? brand.accountAvatarBorder : brand.border,
            borderRadius: 1.5,
            p: 1.75,
          }}
        >
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <PersonOutline sx={{ color: brand.teal, flexShrink: 0 }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography color="text.secondary" variant="body2">
                Assigned practitioner
              </Typography>
              <Typography sx={{ color: brand.teal, fontWeight: 750, overflowWrap: 'anywhere' }}>
                {discoveryAssignee(row, accountId)}
              </Typography>
            </Box>
          </Stack>
        </Paper>
        {row.legacyAssignment && (
          <Alert severity="warning" sx={{ mt: 1.5 }}>
            Previous internal assignment: {row.legacyAssignment}. Assign the practitioner in
            Cliniko.
          </Alert>
        )}
      </Box>
      {(showDetails || editable) && (
        <Stack
          direction="row"
          sx={{
            borderTop: `1px solid ${brand.border}`,
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: 1,
            p: { sm: 2, xs: 1.75 },
          }}
        >
          {showDetails && (
            <Button
              onClick={onDetails}
              startIcon={<PhoneOutlined />}
              sx={{ textTransform: 'none' }}
              variant="outlined"
            >
              Call details
            </Button>
          )}
          {canClaim && (
            <Button
              disabled={busy}
              onClick={onClaim}
              startIcon={<PersonAddAlt1Outlined />}
              sx={{ textTransform: 'none' }}
              variant="contained"
            >
              Assign to me
            </Button>
          )}
          {editable && (
            <IconButton
              aria-label={`Assignment options for ${row.patient}`}
              aria-controls={open ? menuId : undefined}
              aria-expanded={open}
              aria-haspopup="menu"
              sx={{ ml: 'auto' }}
              disabled={busy}
              onClick={event => setAnchor(event.currentTarget)}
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
      )}
    </Box>
  );
};
