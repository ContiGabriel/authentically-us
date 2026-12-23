import { brand } from '../../theme/tokens';
import { helpCategories } from './helpCatalog';
import ArrowForward from '@mui/icons-material/ArrowForward';
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import type { HelpIssue, HelpTopic } from './helpTypes';

export const HelpTopicCard = ({
  issue,
  onSelect,
  path,
  topic,
}: {
  issue?: HelpIssue;
  onSelect?: (id: string) => void;
  path: string;
  topic: HelpTopic;
}) => {
  const target = issue ? `${topic.id}/${issue.id}` : topic.id;
  return (
    <ButtonBase
      {...(onSelect
        ? { component: 'button' as const, onClick: () => onSelect(target) }
        : { component: Link, hash: target, to: path })}
      sx={{
        '&:hover, &.Mui-focusVisible': {
          bgcolor: brand.contentActionHover,
          borderColor: brand.bookingControlBorder,
        },
        alignItems: 'stretch',
        bgcolor: brand.surface,
        border: `1px solid ${brand.border}`,
        borderRadius: 2.5,
        display: 'flex',
        height: '100%',
        p: 2,
        textAlign: 'start',
        width: '100%',
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ width: '100%' }}>
        <Box
          sx={{
            bgcolor: brand.tint,
            borderRadius: 1.5,
            color: brand.teal,
            display: 'grid',
            flexShrink: 0,
            height: 40,
            placeItems: 'center',
            width: 40,
          }}
        >
          <ArticleOutlined fontSize="small" aria-hidden />
        </Box>
        <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary">
            {issue ? 'Troubleshooting · ' + topic.title : helpCategories[topic.category]}
          </Typography>
          <Typography sx={{ color: brand.teal, fontWeight: 750, lineHeight: 1.35 }}>
            {issue?.title ?? topic.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
            {issue ? issue.steps[0] : topic.summary}
          </Typography>
        </Stack>
        <ArrowForward
          fontSize="small"
          aria-hidden
          sx={{ alignSelf: 'center', color: brand.action, flexShrink: 0 }}
        />
      </Stack>
    </ButtonBase>
  );
};
