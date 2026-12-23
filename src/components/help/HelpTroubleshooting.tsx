import { brand } from '../../theme/tokens';
import { HelpIssueList } from './HelpIssueList';
import ExpandMore from '@mui/icons-material/ExpandMore';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId } from 'react';
import type { HelpIssue } from './helpTypes';

export const HelpTroubleshooting = ({
  compact = false,
  issues,
  selectedIssue,
  title = 'Troubleshooting',
}: {
  compact?: boolean;
  issues: readonly HelpIssue[];
  selectedIssue?: string;
  title?: string;
}) => {
  const id = useId();
  if (!issues.length) return null;
  const selected = issues.find(issue => issue.id === selectedIssue);

  return (
    <Accordion
      key={selectedIssue ?? 'all'}
      defaultExpanded={Boolean(selected)}
      disableGutters
      elevation={0}
      sx={{
        '&::before': { display: 'none' },
        bgcolor: brand.tint,
        border: `1px solid ${brand.border}`,
        borderRadius: '12px !important',
        minWidth: 0,
      }}
    >
      <AccordionSummary
        aria-controls={`${id}-issues`}
        expandIcon={<ExpandMore />}
        id={`${id}-heading`}
      >
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', color: brand.teal, minWidth: 0 }}
        >
          <HelpOutlined fontSize="small" sx={{ flexShrink: 0 }} />
          <Typography component="span" sx={{ fontWeight: 750 }}>
            {title}
          </Typography>
          <Typography component="span" color="text.secondary" variant="caption">
            ({issues.length})
          </Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ p: compact ? 1 : 1.5, pt: 0 }}>
        <HelpIssueList compact={compact} issues={issues} selectedIssue={selectedIssue} />
      </AccordionDetails>
    </Accordion>
  );
};
