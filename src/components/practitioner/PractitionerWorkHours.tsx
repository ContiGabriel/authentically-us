import { practitionerPortal } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { PortalRecordList, PortalRecordStack } from '../layout/PortalRecordList';
import { formatMinutes, recentRange } from '../placement/hours';
import { HoursRange } from '../placement/HoursRange';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

const ukDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const workDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const card = { borderRadius: 2, p: { sm: 3, xs: 2 } };

export const PractitionerWorkHours = ({ accountId }: { accountId: string }) => {
  const [range, setRange] = useState(recentRange);
  const report = useQuery({
    queryFn: () => practitionerPortal.workHours(range),
    queryKey: ['practitioner-private', accountId, 'work-hours', range],
    retry: false,
  });
  const totals = report.data?.rows.reduce(
    (sum, row) => ({
      admin: sum.admin + row.adminMinutes,
      contact: sum.contact + row.contactMinutes,
      discovery: sum.discovery + (row.discoveryCalls ?? 0),
      sessions: sum.sessions + row.sessions,
    }),
    { admin: 0, contact: 0, discovery: 0, sessions: 0 },
  );
  return (
    <PortalRecordStack spacing={2}>
      <Typography color="text.secondary">
        Hours from individual Cliniko appointments marked as attended. A 50-minute session includes
        10 minutes of admin. Assigned discovery calls use their recorded call and admin durations.
      </Typography>
      <HoursRange change={setRange} range={range} />
      {report.isPending && <p role="status">Loading work hours…</p>}
      {report.error && <Alert severity="error">{report.error.message}</Alert>}
      {report.data && totals && (
        <>
          <Paper
            variant="outlined"
            sx={{ ...card, bgcolor: brand.tint, borderColor: brand.border }}
          >
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <ScheduleOutlined aria-hidden sx={{ color: brand.teal, fontSize: 32 }} />
                <Box>
                  <Typography component="h2" variant="body2">
                    Total hours worked
                  </Typography>
                  <Typography
                    sx={{ color: brand.teal, fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
                    variant="h4"
                  >
                    {formatMinutes(totals.contact + totals.admin)}
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    {workDate.formatRange(new Date(range.from), new Date(range.to))}
                  </Typography>
                </Box>
              </Stack>
              <Box
                component="dl"
                sx={{
                  display: 'grid',
                  gap: 1,
                  gridTemplateColumns: 'repeat(auto-fit, minmax(8rem, 1fr))',
                  m: 0,
                }}
              >
                {[
                  ['Client contact', formatMinutes(totals.contact)],
                  ['Admin time', formatMinutes(totals.admin)],
                  ['Attended sessions', totals.sessions],
                  ['Discovery calls', totals.discovery],
                ].map(([label, value]) => (
                  <Box key={label} sx={{ bgcolor: brand.surface, borderRadius: 1.5, p: 1.25 }}>
                    <Typography component="dt" color="text.secondary" variant="body2">
                      {label}
                    </Typography>
                    <Typography
                      component="dd"
                      sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700, m: 0 }}
                      variant="h6"
                    >
                      {value}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Stack>
          </Paper>
          <Typography component="h2" variant="h6" id="work-hours-breakdown">
            Daily breakdown
          </Typography>
          <PortalRecordList
            aria-labelledby="work-hours-breakdown"
            resetKey={`${range.from}:${range.to}`}
          >
            <Paper variant="outlined" sx={card}>
              {report.data.rows.length === 0 && (
                <Typography>No attended appointments in this period.</Typography>
              )}
              {report.data.rows.map(row => (
                <Stack
                  key={row.date}
                  direction={{ sm: 'row', xs: 'column' }}
                  spacing={1}
                  sx={{
                    borderColor: 'divider',
                    borderTop: 1,
                    justifyContent: 'space-between',
                    mt: 1.5,
                    pt: 1.5,
                  }}
                >
                  <div>
                    <Typography component="strong">{ukDate.format(new Date(row.date))}</Typography>
                    <Typography color="text.secondary" variant="body2">
                      {row.sessions} {row.sessions === 1 ? 'session' : 'sessions'} ·{' '}
                      {formatMinutes(row.contactMinutes)} client contact ·{' '}
                      {formatMinutes(row.adminMinutes)} admin
                      {Boolean(row.discoveryCalls) &&
                        ` · ${row.discoveryCalls} discovery ${row.discoveryCalls === 1 ? 'call' : 'calls'}`}
                    </Typography>
                  </div>
                  <Typography sx={{ fontWeight: 700 }}>
                    {formatMinutes(row.contactMinutes + row.adminMinutes)}
                  </Typography>
                </Stack>
              ))}
            </Paper>
          </PortalRecordList>
        </>
      )}
    </PortalRecordStack>
  );
};
