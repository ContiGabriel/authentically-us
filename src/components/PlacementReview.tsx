import { practitionerPortal } from '../services/practitionerPortal';
import { brand } from '../theme/tokens';
import { formatMinutes, HoursEntries, HoursRange, recentRange } from './PlacementHours';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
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
const placementDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

export const PlacementReview = ({ canRemoveApproval = false }: { canRemoveApproval?: boolean }) => {
  const cache = useQueryClient();
  const overview = usePlacementOverview();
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
            {overview.data.students.map(student => {
              const target = student.targetMinutes;
              const progress = target
                ? Math.min(100, Math.floor((student.approvedMinutes / target) * 100))
                : null;
              return (
                <Paper
                  key={student.id}
                  variant="outlined"
                  sx={{
                    bgcolor: student.id === reviewId ? brand.tint : brand.surface,
                    borderRadius: 2,
                    p: 2,
                  }}
                >
                  <Stack spacing={1.25}>
                    <Stack
                      direction="row"
                      sx={{
                        alignItems: 'start',
                        flexWrap: 'wrap',
                        gap: 1,
                        justifyContent: 'space-between',
                      }}
                    >
                      <Typography component="h3" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
                        {student.name}
                      </Typography>
                      <Chip
                        size="small"
                        variant="outlined"
                        color={
                          student.disabled ? 'warning' : student.active ? 'success' : 'default'
                        }
                        label={
                          student.disabled
                            ? 'Suspended'
                            : student.active
                              ? 'Active'
                              : 'Invite pending'
                        }
                      />
                    </Stack>
                    {student.placementStart && (
                      <Typography variant="body2" color="text.secondary">
                        Placement start {placementDate.format(new Date(student.placementStart))}
                      </Typography>
                    )}
                    <Typography variant="h6" sx={{ color: brand.teal }}>
                      {formatMinutes(student.approvedMinutes)} approved
                    </Typography>
                    {target && progress !== null ? (
                      <>
                        <LinearProgress
                          aria-label={student.name + ' placement target progress'}
                          value={progress}
                          variant="determinate"
                        />
                        <Typography variant="body2" color="text.secondary">
                          {student.approvedMinutes >= target
                            ? 'Target reached'
                            : progress + '% complete'}{' '}
                          · {formatMinutes(target)} target
                        </Typography>
                      </>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No target set
                      </Typography>
                    )}
                    <Button
                      aria-pressed={student.id === reviewId}
                      onClick={() => {
                        if (student.id === reviewId) {
                          reviewTitleRef.current?.focus();
                          return;
                        }
                        setSelectedId(student.id);
                        setPage(1);
                        update.reset();
                      }}
                      sx={{ alignSelf: 'start' }}
                      variant={student.id === reviewId ? 'contained' : 'outlined'}
                    >
                      Review hours
                    </Button>
                  </Stack>
                </Paper>
              );
            })}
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
            <Box sx={{ bgcolor: brand.tint, borderRadius: 2, p: { sm: 2, xs: 1.5 } }}>
              <HoursRange
                change={value => {
                  setRange(value);
                  setPage(1);
                }}
                range={range}
              />
            </Box>
            {reviewError && <Alert severity="error">{reviewError.message}</Alert>}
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
                      canRemoveApproval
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
