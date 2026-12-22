import { brand } from '../../theme/tokens';
import { formatMinutes } from '../placement/hours';
import { WorkHoursEntry } from './WorkHoursEntry';
import { groupWorkEntries, weekStart, workTotals } from './workHoursGrouping';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId } from 'react';
import type { WorkEntry } from '../../services/practitionerPortal';
import type { ReactNode } from 'react';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' });
export const WorkHoursSummary = ({ rows }: { rows: WorkEntry[] }) => {
  const total = workTotals(rows);
  return (
    <Box
      component="dl"
      sx={{
        display: 'grid',
        gap: 1,
        gridTemplateColumns: 'repeat(auto-fit, minmax(7rem, 1fr))',
        m: 0,
      }}
    >
      {[
        ['Confirmed hours', formatMinutes(total.contact + total.admin)],
        ['Client contact', formatMinutes(total.contact)],
        ['Admin time', formatMinutes(total.admin)],
        ['Discovery calls', total.discovery],
      ].map(([label, value]) => (
        <Box key={label} sx={{ bgcolor: brand.tint, borderRadius: 1.5, p: 1.25 }}>
          <Typography component="dt" color="text.secondary" variant="body2">
            {label}
          </Typography>
          <Typography component="dd" sx={{ fontWeight: 700, m: 0 }} variant="h6">
            {value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};
const Group = ({
  children,
  expanded = false,
  rows,
  title,
}: {
  children: ReactNode;
  expanded?: boolean;
  rows: WorkEntry[];
  title: string;
}) => {
  const id = useId();
  const totals = workTotals(rows);
  const pending = rows.filter(row => row.status === 'pending').length;
  return (
    <Accordion
      defaultExpanded={expanded}
      elevation={0}
      disableGutters
      slotProps={{ transition: { unmountOnExit: true } }}
      sx={{
        '&:before': { display: 'none' },
        '&:first-of-type, &:last-of-type': { borderRadius: 2 },
        border: `1px solid ${brand.border}`,
        borderRadius: 2,
      }}
    >
      <AccordionSummary
        id={`${id}-summary`}
        aria-controls={`${id}-records`}
        expandIcon={<ExpandMore />}
        sx={{ '& .MuiAccordionSummary-content': { minWidth: 0 } }}
      >
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={0.5}
          sx={{ alignItems: { sm: 'center' }, flex: 1, justifyContent: 'space-between', pr: 1 }}
        >
          <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {formatMinutes(totals.contact + totals.admin)} confirmed
            {pending > 0 ? ` · ${pending} to review` : ''}
          </Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ px: { sm: 1.5, xs: 1 } }}>{children}</AccordionDetails>
    </Accordion>
  );
};
export const WorkWeeks = ({
  expandFirst = false,
  review,
  rows,
}: {
  expandFirst?: boolean;
  review: (row: WorkEntry) => void;
  rows: WorkEntry[];
}) => (
  <Stack spacing={1}>
    {groupWorkEntries(rows, row => weekStart(row.date)).map(([week, entries], index) => {
      const start = new Date(week + 'T00:00:00Z');
      const end = new Date(start.getTime() + 6 * 86400000);
      return (
        <Group
          key={week}
          rows={entries}
          title={dateFormat.formatRange(start, end)}
          expanded={expandFirst && index === 0}
        >
          <Stack spacing={1}>
            {entries.map(row => (
              <WorkHoursEntry key={row.id} row={row} onReview={() => review(row)} />
            ))}
          </Stack>
        </Group>
      );
    })}
  </Stack>
);
export const WorkHistory = ({
  review,
  rows,
}: {
  review: (row: WorkEntry) => void;
  rows: WorkEntry[];
}) => (
  <Stack spacing={1.25}>
    {groupWorkEntries(rows, row => row.date.slice(0, 4)).map(([year, yearRows]) => (
      <Group key={year} rows={yearRows} title={year}>
        <Stack spacing={1}>
          {groupWorkEntries(yearRows, row => row.date.slice(0, 7)).map(([month, entries]) => (
            <Group
              key={month}
              title={monthFormat.format(new Date(month + '-01T00:00:00Z'))}
              rows={entries}
            >
              <WorkWeeks rows={entries} review={review} />
            </Group>
          ))}
        </Stack>
      </Group>
    ))}
  </Stack>
);
