import { brand } from '../../theme/tokens';
import { SupervisionEntry } from './SupervisionEntry';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId } from 'react';
import type { SupervisionAppointment } from '../../services/practitionerPortal';

export const SupervisionYears = ({
  busy,
  needsAttention,
  rows,
  save,
}: {
  busy: boolean;
  needsAttention: (row: SupervisionAppointment) => boolean;
  rows: SupervisionAppointment[];
  save: (input: object) => void;
}) => {
  const groupId = useId();
  const years = new Map<string, SupervisionAppointment[]>();
  for (const row of rows) {
    const year = row.starts.slice(0, 4);
    const yearRows = years.get(year);
    if (yearRows) yearRows.push(row);
    else years.set(year, [row]);
  }

  return (
    <Stack spacing={1.25}>
      {Array.from(years, ([year, entries], index) => (
        <Accordion
          defaultExpanded={index === 0}
          disableGutters
          elevation={0}
          key={year}
          slotProps={{ heading: { component: 'h3' } }}
          sx={{
            '&::before': { display: 'none' },
            '&:first-of-type, &:last-of-type': { borderRadius: 2 },
            bgcolor: brand.reportSurface,
            border: `1px solid ${brand.border}`,
            borderRadius: 2,
          }}
        >
          <AccordionSummary
            aria-controls={`${groupId}-${year}-records`}
            expandIcon={<ExpandMore />}
            id={`${groupId}-${year}-heading`}
          >
            <Stack direction="row" sx={{ alignItems: 'baseline', flexWrap: 'wrap', gap: 1.25 }}>
              <Typography component="span" sx={{ color: brand.teal, fontWeight: 750 }}>
                {year}
              </Typography>
              <Typography component="span" color="text.secondary" variant="body2">
                {entries.length} {entries.length === 1 ? 'appointment' : 'appointments'}
              </Typography>
            </Stack>
          </AccordionSummary>
          <AccordionDetails sx={{ px: { sm: 1.5, xs: 1 } }}>
            <Stack component="ul" spacing={0.75} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {entries.map(row => (
                <SupervisionEntry
                  busy={busy}
                  key={row.id + row.starts}
                  needsAttention={needsAttention(row)}
                  row={row}
                  save={save}
                />
              ))}
            </Stack>
          </AccordionDetails>
        </Accordion>
      ))}
    </Stack>
  );
};
