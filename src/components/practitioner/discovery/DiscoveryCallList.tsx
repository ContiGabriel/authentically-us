import { nameInitials } from '../../../services/nameInitials';
import { brand } from '../../../theme/tokens';
import {
  discoveryAssignee,
  discoveryDateTime,
  discoveryStatusColour,
  discoveryStatuses,
} from './discoveryCallPresentation';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { DiscoveryCall } from '../../../services/discoveryCalls';

export const DiscoveryCallList = ({
  accountId,
  calls,
  onSelect,
  selectedId,
}: {
  accountId: string;
  calls: readonly DiscoveryCall[];
  onSelect: (id: string) => void;
  selectedId: string;
}) => (
  <List aria-label="Discovery call list" disablePadding sx={{ display: 'grid', gap: 0.75, p: 1 }}>
    {calls.map(row => (
      <ListItem key={row.id} disablePadding sx={{ minWidth: 0 }}>
        <ListItemButton
          aria-current={selectedId === row.id ? 'true' : undefined}
          aria-label={`View discovery call for ${row.patient}, ${discoveryDateTime.format(new Date(row.starts))}, ${discoveryStatuses[row.status]}, ${discoveryAssignee(row, accountId)}`}
          component="button"
          onClick={() => onSelect(row.id)}
          selected={selectedId === row.id}
          type="button"
          sx={{
            '&:hover': { bgcolor: brand.aboutSurface },
            '&.Mui-selected, &.Mui-selected:hover': {
              bgcolor: brand.tint,
              borderColor: brand.accountAvatarBorder,
            },
            alignItems: 'flex-start',
            border: `1px solid ${brand.border}`,
            borderRadius: 1.25,
            gap: 1,
            minWidth: 0,
            p: 1.25,
            textAlign: 'left',
            transition: 'background-color 160ms, border-color 160ms',
            width: '100%',
          }}
        >
          <Avatar
            aria-hidden
            component="span"
            sx={{
              bgcolor: brand.accountAvatarRing,
              color: brand.teal,
              flexShrink: 0,
              fontSize: '.8rem',
              fontWeight: 750,
              height: '2.25rem',
              width: '2.25rem',
            }}
          >
            {nameInitials(row.patient)}
          </Avatar>
          <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              component="strong"
              sx={{
                color: brand.teal,
                display: 'block',
                fontSize: '.95rem',
                fontWeight: 750,
                overflowWrap: 'anywhere',
              }}
            >
              {row.patient}
            </Typography>
            <Typography
              component="time"
              dateTime={row.starts}
              variant="caption"
              sx={{ color: brand.muted, display: 'block', mt: 0.25 }}
            >
              {discoveryDateTime.format(new Date(row.starts))}
            </Typography>
            <Stack
              component="span"
              direction="row"
              sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}
            >
              {row.status !== 'upcoming' && (
                <Chip
                  component="span"
                  color={discoveryStatusColour(row.status)}
                  label={discoveryStatuses[row.status]}
                  size="small"
                  variant="outlined"
                />
              )}
              {row.status === 'upcoming' && !row.practitioner ? (
                <Chip
                  component="span"
                  color="primary"
                  label="Unassigned"
                  size="small"
                  variant="outlined"
                />
              ) : (
                <Typography
                  component="span"
                  variant="body2"
                  sx={{
                    color: row.practitioner === accountId ? brand.teal : brand.muted,
                    fontWeight: row.practitioner === accountId ? 700 : 400,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {discoveryAssignee(row, accountId)}
                </Typography>
              )}
            </Stack>
          </Box>
        </ListItemButton>
      </ListItem>
    ))}
  </List>
);
