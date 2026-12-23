import { downloadPdf } from '../../services/downloadPdf';
import { practitionerPortal } from '../../services/practitionerPortal';
import { todayWorkDate } from './ManualWorkFields';
import { workMonth } from './workHoursGrouping';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useMutation } from '@tanstack/react-query';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';
import type { ReportRange } from '../../services/practitionerPortal';
import 'dayjs/locale/en-gb';

export const WorkHoursReportDialog = ({
  close,
  earliestDate,
}: {
  close: () => void;
  earliestDate?: string;
}) => {
  const [from, setFrom] = useState<Dayjs | null>(() => dayjs(workMonth() + '-01'));
  const [to, setTo] = useState<Dayjs | null>(() => dayjs(todayWorkDate()));
  const [openPicker, setOpenPicker] = useState<'from' | 'to' | null>(null);
  const today = dayjs(todayWorkDate());
  const valid = Boolean(
    from?.isValid() &&
    to?.isValid() &&
    !from.isAfter(to, 'day') &&
    !to.isAfter(today, 'day') &&
    !from.isBefore(dayjs('1970-01-01'), 'day'),
  );
  const download = useMutation({
    mutationFn: (range: ReportRange) =>
      downloadPdf(
        practitionerPortal.workHoursPdf(range),
        `work-hours-${range.from}-to-${range.to}.pdf`,
      ),
    onSuccess: close,
  });
  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open
      onClose={download.isPending ? undefined : close}
      aria-labelledby="work-report-title"
    >
      <DialogTitle id="work-report-title">Download work hours report</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography color="text.secondary">
            Choose the reporting period for your PDF. The report includes confirmed imported and
            manual entries, contact and administration minutes, and total time worked.
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            <Button
              size="small"
              variant="outlined"
              disabled={download.isPending}
              onClick={() => {
                setFrom(today.startOf('month'));
                setTo(today);
              }}
            >
              This month
            </Button>
            <Button
              size="small"
              variant="outlined"
              disabled={download.isPending}
              onClick={() => {
                setFrom(today.subtract(1, 'month').startOf('month'));
                setTo(today.subtract(1, 'month').endOf('month'));
              }}
            >
              Previous month
            </Button>
            <Button
              size="small"
              variant="outlined"
              disabled={download.isPending}
              onClick={() => {
                setFrom(today.startOf('year'));
                setTo(today);
              }}
            >
              This year
            </Button>
            {earliestDate && (
              <Button
                size="small"
                variant="outlined"
                disabled={download.isPending}
                onClick={() => {
                  setFrom(dayjs(earliestDate));
                  setTo(today);
                }}
              >
                All time
              </Button>
            )}
          </Stack>
          <LocalizationProvider adapterLocale="en-gb" dateAdapter={AdapterDayjs}>
            <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1.5}>
              <DatePicker
                label="From"
                value={from}
                minDate={dayjs('1970-01-01')}
                maxDate={to?.isValid() && to.isBefore(today, 'day') ? to : today}
                disabled={download.isPending}
                open={openPicker === 'from'}
                onOpen={() => setOpenPicker('from')}
                onClose={() => setOpenPicker(null)}
                onChange={(value, context) => {
                  if (!context.validationError) setFrom(value);
                }}
                slotProps={{
                  field: { readOnly: true },
                  textField: {
                    fullWidth: true,
                    onClick: () => setOpenPicker('from'),
                    required: true,
                  },
                }}
              />
              <DatePicker
                label="To"
                value={to}
                minDate={from?.isValid() ? from : dayjs('1970-01-01')}
                maxDate={today}
                disabled={download.isPending}
                open={openPicker === 'to'}
                onOpen={() => setOpenPicker('to')}
                onClose={() => setOpenPicker(null)}
                onChange={(value, context) => {
                  if (!context.validationError) setTo(value);
                }}
                slotProps={{
                  field: { readOnly: true },
                  textField: {
                    fullWidth: true,
                    onClick: () => setOpenPicker('to'),
                    required: true,
                  },
                }}
              />
            </Stack>
          </LocalizationProvider>
          {download.error && <Alert severity="error">{download.error.message}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button disabled={download.isPending} onClick={close}>
          Cancel
        </Button>
        <Button
          startIcon={<DownloadOutlined />}
          variant="contained"
          disabled={!valid || download.isPending}
          onClick={() => {
            if (from && to && valid)
              download.mutate({ from: from.format('YYYY-MM-DD'), to: to.format('YYYY-MM-DD') });
          }}
        >
          {download.isPending ? 'Preparing PDF…' : 'Download PDF'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
