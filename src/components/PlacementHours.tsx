import { brand } from '../theme/tokens';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import EventNoteOutlined from '@mui/icons-material/EventNoteOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { HoursRow, ReportRange } from '../services/practitionerPortal';

const day = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'Europe/London' });
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Europe/London' });
export const recentRange = () => ({
  from: day.format(Date.now() - 30 * 86_400_000),
  to: day.format(Date.now()),
});
export const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return rest + ' min';
  return hours + ' h' + (rest ? ' ' + rest + ' min' : '');
};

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

type PlacementReportProps = {
  changeRange: (range: ReportRange) => void;
  download: string;
  range: ReportRange;
  report?: { minutes: number; rows: HoursRow[]; totalMinutes: number };
  targetMinutes: number | null;
};

export const PlacementReport = ({
  changeRange,
  download,
  range,
  report,
  targetMinutes,
}: PlacementReportProps) => {
  const progress =
    report && targetMinutes
      ? Math.min(100, Math.floor((report.totalMinutes / targetMinutes) * 100))
      : null;

  return (
    <Stack spacing={3}>
      {report && (
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { sm: 'repeat(2, minmax(0, 1fr))', xs: '1fr' },
          }}
        >
          <Stack
            spacing={0.75}
            sx={{
              bgcolor: brand.tint,
              border: `1px solid ${brand.border}`,
              borderRadius: 3,
              p: 2.25,
            }}
          >
            <Typography color="text.secondary" variant="body2">
              Approved placement total
            </Typography>
            <Typography sx={{ color: brand.teal, fontWeight: 750 }} variant="h5">
              {formatMinutes(report.totalMinutes)}
            </Typography>
            {progress !== null && targetMinutes && (
              <>
                <LinearProgress
                  aria-label="Progress towards placement target"
                  value={progress}
                  variant="determinate"
                  sx={{ borderRadius: 1, height: 6 }}
                />
                <Typography color="text.secondary" variant="body2">
                  {report.totalMinutes >= targetMinutes
                    ? 'Target reached'
                    : progress + '% complete'}{' '}
                  · Target {formatMinutes(targetMinutes)}
                </Typography>
              </>
            )}
          </Stack>
          <Stack
            spacing={0.75}
            sx={{ bgcolor: '#edf5f8', border: '1px solid #dbe7ee', borderRadius: 3, p: 2.25 }}
          >
            <Typography color="text.secondary" variant="body2">
              Approved in selected period
            </Typography>
            <Typography sx={{ color: brand.teal, fontWeight: 750 }} variant="h5">
              {formatMinutes(report.minutes)}
            </Typography>
          </Stack>
        </Box>
      )}
      <Box
        component="section"
        aria-labelledby="placement-breakdown"
        sx={{
          border: `1px solid ${brand.border}`,
          borderRadius: 3,
          p: { sm: 2.5, xs: 1.75 },
        }}
      >
        <Stack spacing={2}>
          <Stack
            direction={{ sm: 'row', xs: 'column' }}
            spacing={1.25}
            sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: brand.teal }}>
              <EventNoteOutlined aria-hidden="true" />
              <Typography component="h2" id="placement-breakdown" sx={{ fontWeight: 750 }}>
                Hours breakdown
              </Typography>
            </Stack>
            {report && (
              <Button
                component="a"
                href={download}
                startIcon={<DownloadOutlined />}
                variant="outlined"
                sx={{ alignSelf: { sm: 'center', xs: 'flex-start' }, textTransform: 'none' }}
              >
                Download PDF
              </Button>
            )}
          </Stack>
          <HoursRange change={changeRange} range={range} />
          {report && <HoursEntries rows={report.rows} />}
        </Stack>
      </Box>
    </Stack>
  );
};
