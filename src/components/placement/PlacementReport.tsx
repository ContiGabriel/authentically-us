import { brand } from '../../theme/tokens';
import { PortalRecordList, PortalRecordStack } from '../layout/PortalRecordList';
import { formatMinutes } from './hours';
import { HoursEntries } from './HoursEntries';
import { HoursRange } from './HoursRange';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import EventNoteOutlined from '@mui/icons-material/EventNoteOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { HoursRow, ReportRange } from '../../services/practitionerPortal';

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
    <PortalRecordStack spacing={2.5}>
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
            sx={{
              bgcolor: brand.reportSurface,
              border: `1px solid ${brand.reportBorder}`,
              borderRadius: 3,
              p: 2.25,
            }}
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
      <PortalRecordStack
        role="region"
        aria-labelledby="placement-breakdown"
        spacing={2}
        sx={{
          border: `1px solid ${brand.border}`,
          borderRadius: 3,
          p: { sm: 2.5, xs: 1.75 },
        }}
      >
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
        {report && (
          <PortalRecordList
            aria-labelledby="placement-breakdown"
            resetKey={`${range.from}:${range.to}`}
          >
            <HoursEntries rows={report.rows} />
          </PortalRecordList>
        )}
      </PortalRecordStack>
    </PortalRecordStack>
  );
};
