import { brand } from '../../theme/tokens';
import { formatMinutes } from './hours';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { HoursRow } from '../../services/practitionerPortal';

const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Europe/London' });

export const HoursEntries = ({
  remove,
  rows,
}: {
  remove?: (id: string) => void;
  rows: HoursRow[];
}) =>
  rows.length ? (
    <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0 }}>
      {rows.map(row => (
        <Stack
          component="li"
          direction={{ sm: 'row', xs: 'column' }}
          key={row.appointment}
          spacing={1}
          sx={{
            alignItems: { sm: 'center' },
            borderBottom: 1,
            borderColor: 'divider',
            justifyContent: 'space-between',
            py: 1,
          }}
        >
          <div>
            <Typography component="strong" sx={{ fontWeight: 700 }}>
              {row.activity}
            </Typography>
            <Typography color="text.secondary" component="div" variant="body2">
              <time dateTime={row.starts}>{date.format(new Date(row.starts))}</time>
            </Typography>
            {row.adminMinutes > 0 && (
              <Typography color="text.secondary" variant="body2">
                {row.contactMinutes} min client contact + {row.adminMinutes} min admin
              </Typography>
            )}
          </div>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Typography
              sx={{ color: brand.teal, fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
            >
              {formatMinutes(row.minutes)}
            </Typography>
            {remove && <Button onClick={() => remove(row.appointment)}>Remove approval</Button>}
          </Stack>
        </Stack>
      ))}
    </Stack>
  ) : (
    <Typography color="text.secondary">No approved hours in this period.</Typography>
  );
