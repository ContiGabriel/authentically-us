import { usePlacementTasks } from '../../queries/placementTaskQueries';
import { downloadPdf } from '../../services/downloadPdf';
import { practitionerPortal, type ReportRange } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { formatMinutes, recentRange } from './hours';
import { HoursEntries } from './HoursEntries';
import { HoursRange } from './HoursRange';
import { PlacementStudentCard } from './PlacementStudentCard';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

export const placementOverviewKey = ['private', 'placement-overview'] as const;
export const placementReviewKey = ['private', 'placement-review'] as const;
export const usePlacementOverview = (enabled = true) =>
  useQuery({
    enabled,
    queryFn: practitionerPortal.placementOverview,
    queryKey: placementOverviewKey,
    retry: false,
  });

const date = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});

export const PlacementReview = ({ isAdmin = false }: { isAdmin?: boolean }) => {
  const cache = useQueryClient();
  const overview = usePlacementOverview();
  const tasks = usePlacementTasks(Boolean(overview.data?.students.length));
  const studentsNeedingReview = new Set(tasks.isError ? [] : tasks.data?.studentIds);
  const [selectedId, setSelectedId] = useState('');
  const [range, setRange] = useState(recentRange);
  const [page, setPage] = useState(1);
  const reviewTitleRef = useRef<HTMLHeadingElement>(null);
  const selected = overview.data?.students.find(student => student.id === selectedId);
  const reviewId = selected?.id ?? '';
  useEffect(() => {
    if (reviewId) reviewTitleRef.current?.focus();
  }, [reviewId]);
  const review = useQuery({
    enabled: Boolean(reviewId),
    queryFn: () => practitionerPortal.review(reviewId, range, page),
    queryKey: [...placementReviewKey, reviewId, range, page],
    retry: false,
  });
  const update = useMutation({
    mutationFn: practitionerPortal.updatePlacement,
    onSuccess: async () => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: placementOverviewKey }),
        cache.invalidateQueries({ queryKey: placementReviewKey }),
      ]);
    },
  });
  const download = useMutation({
    mutationFn: ({ id, name, range }: { id: string; name: string; range: ReportRange }) =>
      downloadPdf(
        practitionerPortal.placementReviewPdf(id, range),
        `placement-hours-${name.replace(/[^\p{L}\p{N}-]+/gu, '-')}-${range.from}-to-${range.to}.pdf`,
      ),
  });
  const reviewError = review.error || update.error;
  return (
    <Stack spacing={3} sx={{ '& .MuiButton-root': { textTransform: 'none' } }}>
      {overview.error && <Alert severity="error">{overview.error.message}</Alert>}
      {overview.isPending && <Typography role="status">Loading students…</Typography>}
      {overview.data && (
        <Box component="section" aria-labelledby="student-overview">
          <Typography id="student-overview" component="h2" variant="h6" sx={{ mb: 1.5 }}>
            Student overview
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))',
            }}
          >
            {overview.data.students.map(student => (
              <PlacementStudentCard
                key={student.id}
                needsReview={studentsNeedingReview.has(student.id)}
                onReview={() => {
                  if (student.id === reviewId) {
                    reviewTitleRef.current?.focus();
                    return;
                  }
                  setSelectedId(student.id);
                  setPage(1);
                  update.reset();
                  download.reset();
                }}
                selected={student.id === reviewId}
                student={student}
              />
            ))}
          </Box>
        </Box>
      )}
      {selected && (
        <Paper
          aria-labelledby="review-student-title"
          component="section"
          variant="outlined"
          sx={{ borderColor: brand.border, borderRadius: 3, p: { sm: 3, xs: 2 } }}
        >
          <Stack spacing={2.5}>
            <Stack
              direction={{ sm: 'row', xs: 'column' }}
              spacing={1.25}
              sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
            >
              <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                <EventAvailableOutlined sx={{ color: brand.teal }} />
                <Typography
                  component="h2"
                  id="review-student-title"
                  ref={reviewTitleRef}
                  tabIndex={-1}
                  variant="h6"
                >
                  Review hours for {selected.name}
                </Typography>
              </Stack>
              {isAdmin && (
                <Button
                  startIcon={<DownloadOutlined />}
                  variant="outlined"
                  disabled={download.isPending || update.isPending}
                  onClick={() => download.mutate({ id: selected.id, name: selected.name, range })}
                  sx={{ flexShrink: 0 }}
                >
                  {download.isPending ? 'Preparing PDF…' : 'Download PDF'}
                </Button>
              )}
            </Stack>
            <Box sx={{ bgcolor: brand.tint, borderRadius: 2, p: { sm: 2, xs: 1.5 } }}>
              <HoursRange
                change={value => {
                  setRange(value);
                  setPage(1);
                  download.reset();
                }}
                range={range}
              />
            </Box>
            {reviewError && <Alert severity="error">{reviewError.message}</Alert>}
            {download.error && <Alert severity="error">{download.error.message}</Alert>}
            {review.isPending && <Typography role="status">Loading placement records…</Typography>}
            {review.data && (
              <>
                <Box
                  component="dl"
                  sx={{
                    display: 'grid',
                    gap: 1,
                    gridTemplateColumns: {
                      sm: 'repeat(3, minmax(0, 1fr))',
                      xs: 'minmax(0, 1fr)',
                    },
                    m: 0,
                  }}
                >
                  {[
                    ['Approved in selected period', formatMinutes(review.data.minutes)],
                    ['Approved overall', formatMinutes(selected.approvedMinutes)],
                    ['Appointments on this page', review.data.candidates.length],
                  ].map(([label, value]) => (
                    <Box
                      key={label}
                      sx={{
                        bgcolor: brand.surface,
                        border: `1px solid ${brand.border}`,
                        borderRadius: 2,
                        p: 1.5,
                      }}
                    >
                      <Typography component="dt" color="text.secondary" variant="body2">
                        {label}
                      </Typography>
                      <Typography
                        component="dd"
                        sx={{ color: brand.teal, fontWeight: 700, m: 0 }}
                        variant="h6"
                      >
                        {value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                <Stack spacing={1.25} component="section" aria-labelledby="review-candidates-title">
                  <Typography
                    component="h3"
                    id="review-candidates-title"
                    variant="subtitle1"
                    sx={{ fontWeight: 700 }}
                  >
                    Appointments to review
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    Confirm attendance and client contact before approving. A 50-minute session
                    earns 1 hour, including admin time.
                  </Typography>
                  {review.data.candidates.length === 0 && (
                    <Typography color="text.secondary" variant="body2">
                      No appointments to review on this page.
                    </Typography>
                  )}
                  {review.data.candidates.map(row => (
                    <Stack
                      direction={{ sm: 'row', xs: 'column' }}
                      key={row.id}
                      spacing={1}
                      sx={{
                        alignItems: { sm: 'center' },
                        border: `1px solid ${brand.border}`,
                        borderRadius: 2,
                        justifyContent: 'space-between',
                        p: 1.25,
                      }}
                    >
                      <Box>
                        <Typography component="time" dateTime={row.starts} sx={{ fontWeight: 700 }}>
                          {date.format(new Date(row.starts))}
                        </Typography>
                        <Typography color="text.secondary" variant="body2">
                          {formatMinutes(row.minutes)} client contact
                          {row.minutes === 50 && ' · 1 h credited on approval'}
                        </Typography>
                      </Box>
                      <Button
                        disabled={update.isPending}
                        startIcon={<CheckOutlined />}
                        sx={{ alignSelf: { sm: 'center', xs: 'start' } }}
                        variant="outlined"
                        onClick={() =>
                          update.mutate({ action: 'approve', appointment: row.id, id: reviewId })
                        }
                      >
                        Approve as attended
                      </Button>
                    </Stack>
                  ))}
                  {(page > 1 || review.data.hasNext) && (
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
                        Previous
                      </Button>
                      <Typography color="text.secondary" variant="body2">
                        Page {page}
                      </Typography>
                      <Button disabled={!review.data.hasNext} onClick={() => setPage(page + 1)}>
                        Next
                      </Button>
                    </Stack>
                  )}
                </Stack>
                <Box
                  component="section"
                  aria-labelledby="review-approved-title"
                  sx={{ borderTop: `1px solid ${brand.border}`, pt: 2 }}
                >
                  <Typography
                    component="h3"
                    id="review-approved-title"
                    variant="subtitle1"
                    sx={{ fontWeight: 700 }}
                  >
                    Approved hours in this period
                  </Typography>
                  <HoursEntries
                    rows={review.data.rows}
                    remove={
                      isAdmin
                        ? appointment => {
                            if (!update.isPending)
                              update.mutate({ action: 'remove-hours', appointment, id: reviewId });
                          }
                        : undefined
                    }
                  />
                </Box>
              </>
            )}
          </Stack>
        </Paper>
      )}
    </Stack>
  );
};
