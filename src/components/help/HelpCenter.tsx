import { brand } from '../../theme/tokens';
import { HelpArticle } from './HelpArticle';
import { findHelpTopics, helpCategories, matchingHelpIssue, topicsForRole } from './helpCatalog';
import { HelpTopicCard } from './HelpTopicCard';
import Close from '@mui/icons-material/Close';
import Search from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useLocation } from '@tanstack/react-router';
import { useLayoutEffect, useRef, useState } from 'react';
import type { HelpCategory, HelpRole } from './helpTypes';

const roleLabels: Record<HelpRole, string> = {
  admin: 'Practice administrator',
  practitioner: 'Practitioner',
  practitionerAdmin: 'Practitioner administrator',
  student: 'Student practitioner',
};

export type HelpContentProps = {
  destinations: Partial<Record<string, string>>;
  path: string;
  role: HelpRole;
};

export const HelpContent = ({
  compact = false,
  destinations,
  onNavigate,
  onSelect,
  path,
  role,
  topic,
}: HelpContentProps & {
  compact?: boolean;
  onNavigate?: () => void;
  onSelect?: (id: string) => void;
  topic: string;
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<HelpCategory>();
  const helpRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const scrollRegion = helpRef.current?.closest(
      compact ? '[data-help-scroll]' : '[role="region"][tabindex="0"]',
    );
    scrollRegion?.scrollTo({ left: 0, top: 0 });
    if (!compact) window.scrollTo({ left: 0, top: 0 });
  }, [topic, compact]);
  const topics = topicsForRole(role);
  const [topicId, issueId] = topic.split('/');
  const article = topics.find(item => item.id === topicId);

  if (article)
    return (
      <Box ref={helpRef}>
        <HelpArticle
          article={article}
          compact={compact}
          destination={destinations[article.id]}
          helpPath={path}
          onNavigate={onNavigate}
          onSelect={onSelect}
          selectedIssue={issueId}
          related={topics
            .filter(topic => topic.category === article.category && topic.id !== article.id)
            .slice(0, 3)}
        />
      </Box>
    );

  const results = findHelpTopics(topics, query, category);
  const categoryOrder: HelpCategory[] = ['account', 'practice', 'management', 'settings'];
  const categories = categoryOrder.filter(key => topics.some(topic => topic.category === key));
  const clear = () => {
    setQuery('');
    setCategory(undefined);
  };

  return (
    <Stack ref={helpRef} spacing={compact ? 1.5 : 2.5}>
      <Paper
        variant="outlined"
        sx={{
          bgcolor: brand.tint,
          borderColor: brand.border,
          borderRadius: 3,
          p: compact ? 1.75 : { sm: 3, xs: 2 },
        }}
      >
        <Stack spacing={1.5}>
          <Chip
            label={roleLabels[role]}
            size="small"
            variant="outlined"
            sx={{ alignSelf: 'start', borderColor: brand.bookingControlBorder, color: brand.teal }}
          />
          <Typography
            component="h2"
            variant="h5"
            sx={{
              color: brand.teal,
              fontWeight: 750,
              ...(compact && { '&&': { fontSize: '1.3rem' } }),
            }}
          >
            How can we help?
          </Typography>
          <Typography color="text.secondary">
            Find step-by-step instructions for your account and the tools you use.
          </Typography>
          <TextField
            fullWidth
            size={compact ? 'small' : 'medium'}
            label="Search help"
            placeholder="e.g. reset password, supervision, hours"
            value={query}
            onChange={event => {
              setQuery(event.target.value);
              setCategory(undefined);
            }}
            slotProps={{
              htmlInput: { type: 'search' },
              input: {
                endAdornment: query ? (
                  <InputAdornment position="end">
                    <IconButton aria-label="Clear search" edge="end" onClick={() => setQuery('')}>
                      <Close />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
                startAdornment: (
                  <InputAdornment position="start">
                    <Search aria-hidden />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ bgcolor: brand.surface, borderRadius: 1.5 }}
          />
        </Stack>
      </Paper>
      <Box component="section" aria-label="Help categories">
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <Chip
            clickable
            label="All topics"
            aria-pressed={!category}
            onClick={() => setCategory(undefined)}
            color={category ? 'default' : 'primary'}
            variant={category ? 'outlined' : 'filled'}
          />
          {categories.map(key => (
            <Chip
              clickable
              key={key}
              label={helpCategories[key]}
              aria-pressed={category === key}
              onClick={() => setCategory(key)}
              color={category === key ? 'primary' : 'default'}
              variant={category === key ? 'filled' : 'outlined'}
            />
          ))}
        </Stack>
      </Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography component="h2" variant="h6" sx={{ color: brand.teal, fontWeight: 750 }}>
          {query.trim()
            ? 'Search results'
            : category
              ? helpCategories[category]
              : 'Browse help guides'}
        </Typography>
        <Typography role="status" color="text.secondary" variant="body2">
          {results.length} {results.length === 1 ? 'guide' : 'guides'}
        </Typography>
      </Stack>
      {results.length ? (
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: compact
              ? 'minmax(0, 1fr)'
              : { md: 'repeat(2, minmax(0, 1fr))', xs: 'minmax(0, 1fr)' },
          }}
        >
          {results.map(topic => (
            <HelpTopicCard
              key={topic.id}
              topic={topic}
              path={path}
              onSelect={onSelect}
              issue={matchingHelpIssue(topic, query)}
            />
          ))}
        </Box>
      ) : (
        <Paper variant="outlined" sx={{ borderColor: brand.border, p: 3, textAlign: 'center' }}>
          <Typography variant="h6">No matching guides</Typography>
          <Typography color="text.secondary" sx={{ my: 1 }}>
            Try a different word or browse all topics.
          </Typography>
          <Button onClick={clear}>Show all topics</Button>
        </Paper>
      )}
    </Stack>
  );
};

export const HelpCenter = (props: HelpContentProps) => {
  const hash = useLocation({ select: location => location.hash.replace(/^#/, '') });
  return <HelpContent {...props} topic={hash} />;
};
