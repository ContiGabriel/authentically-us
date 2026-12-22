import { brand } from '../../theme/tokens';
import { helpCategories } from './helpCatalog';
import { HelpTroubleshooting } from './HelpTroubleshooting';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import type { HelpTopic } from './helpTypes';

export const HelpArticle = ({
  article,
  compact = false,
  destination,
  helpPath,
  onNavigate,
  onSelect,
  related,
  selectedIssue,
}: {
  article: HelpTopic;
  compact?: boolean;
  destination?: string;
  helpPath: string;
  onNavigate?: () => void;
  onSelect?: (id: string) => void;
  related: HelpTopic[];
  selectedIssue?: string;
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [article.id, selectedIssue]);

  return (
    <Stack spacing={compact ? 1.5 : 2.5}>
      <Button
        {...(onSelect
          ? { onClick: () => onSelect('') }
          : { component: Link, hash: '', to: helpPath })}
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'start', textTransform: 'none' }}
      >
        Back to help guides
      </Button>
      <Paper
        component="article"
        variant="outlined"
        sx={{
          borderColor: brand.border,
          borderRadius: compact ? 2 : 3,
          p: compact ? 1.75 : { sm: 3.5, xs: 2 },
        }}
      >
        <Stack spacing={compact ? 1.75 : 2.5}>
          <Box>
            <Typography color="text.secondary" variant="caption" sx={{ fontWeight: 700 }}>
              {helpCategories[article.category]}
            </Typography>
            <Typography
              component="h2"
              ref={headingRef}
              tabIndex={-1}
              variant="h4"
              sx={{
                color: brand.teal,
                mt: 0.75,
                ...(compact && { '&&': { fontSize: '1.3rem' }, lineHeight: 1.25 }),
              }}
            >
              {article.title}
            </Typography>
            <Typography
              color="text.secondary"
              sx={{ lineHeight: 1.6, mt: 1 }}
              variant={compact ? 'body2' : 'body1'}
            >
              {article.summary}
            </Typography>
          </Box>
          {article.issues && (
            <HelpTroubleshooting
              compact={compact}
              issues={article.issues}
              selectedIssue={selectedIssue}
            />
          )}
          {article.steps.length > 0 && (
            <Typography
              component="h3"
              variant="subtitle1"
              sx={{ color: brand.teal, fontWeight: 750 }}
            >
              Step-by-step guide
            </Typography>
          )}
          <Stack component="ol" spacing={compact ? 1.5 : 2} sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {article.steps.map((step, index) => (
              <Stack
                component="li"
                key={step}
                direction="row"
                spacing={compact ? 1 : 1.5}
                sx={{ alignItems: 'flex-start' }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    bgcolor: brand.tint,
                    border: `1px solid ${brand.border}`,
                    borderRadius: '50%',
                    color: brand.teal,
                    display: 'grid',
                    flexShrink: 0,
                    fontWeight: 750,
                    height: compact ? 28 : 36,
                    placeItems: 'center',
                    width: compact ? 28 : 36,
                  }}
                >
                  {index + 1}
                </Box>
                <Typography
                  sx={{ lineHeight: 1.65, minWidth: 0, position: 'relative', pt: 0.5 }}
                  variant={compact ? 'body2' : 'body1'}
                >
                  <Box
                    component="span"
                    sx={{
                      clipPath: 'inset(50%)',
                      height: '1px',
                      overflow: 'hidden',
                      position: 'absolute',
                      width: '1px',
                    }}
                  >
                    Step {index + 1}.{' '}
                  </Box>
                  {step}
                </Typography>
              </Stack>
            ))}
          </Stack>
          {article.note && (
            <Alert
              icon={<InfoOutlined />}
              severity="info"
              sx={{ bgcolor: brand.tint, color: brand.ink }}
            >
              {article.note}
            </Alert>
          )}
          {destination && (
            <Button
              component={Link}
              endIcon={<ArrowForward />}
              onClick={onNavigate}
              sx={{ alignSelf: 'start', textTransform: 'none' }}
              to={destination}
              variant="contained"
            >
              Open the relevant page
            </Button>
          )}
        </Stack>
      </Paper>
      {related.length > 0 && (
        <Box component="section" aria-label="Related help">
          <Typography component="h3" variant="h6" sx={{ color: brand.teal, mb: 1 }}>
            Related guides
          </Typography>
          <Stack spacing={0.75}>
            {related.map(topic => (
              <Button
                key={topic.id}
                {...(onSelect
                  ? { onClick: () => onSelect(topic.id) }
                  : { component: Link, hash: topic.id, to: helpPath })}
                endIcon={<ArrowForward />}
                sx={{ justifyContent: 'space-between', textAlign: 'start', textTransform: 'none' }}
                variant="outlined"
              >
                {topic.title}
              </Button>
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  );
};
