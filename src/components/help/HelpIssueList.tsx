import { brand } from '../../theme/tokens';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId, useState } from 'react';
import type { HelpIssue } from './helpTypes';

export const HelpIssueList = ({
  compact = false,
  issues,
  selectedIssue,
}: {
  compact?: boolean;
  issues: readonly HelpIssue[];
  selectedIssue?: string;
}) => {
  const id = useId();
  const [expandedIssue, setExpandedIssue] = useState(selectedIssue);
  const selected = issues.find(issue => issue.id === selectedIssue);
  const orderedIssues = selected
    ? [selected, ...issues.filter(issue => issue.id !== selected.id)]
    : issues;

  return (
    <Stack spacing={0.75}>
      {orderedIssues.map(issue => (
        <Accordion
          key={issue.id}
          disableGutters
          elevation={0}
          expanded={expandedIssue === issue.id}
          onChange={(_, expanded) => setExpandedIssue(expanded ? issue.id : undefined)}
          slotProps={{ transition: { unmountOnExit: true } }}
          sx={{
            '&::before': { display: 'none' },
            bgcolor: brand.surface,
            border: `1px solid ${brand.border}`,
            borderRadius: '8px !important',
            minWidth: 0,
          }}
        >
          <AccordionSummary
            aria-controls={`${id}-${issue.id}-content`}
            expandIcon={<ExpandMore />}
            id={`${id}-${issue.id}-heading`}
            sx={{ '& .MuiAccordionSummary-content': { minWidth: 0 }, px: compact ? 1.25 : 2 }}
          >
            <Typography
              variant={compact ? 'body2' : 'body1'}
              sx={{
                color: brand.teal,
                fontWeight: 700,
                lineHeight: 1.45,
                overflowWrap: 'anywhere',
              }}
            >
              {issue.title}
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 0, px: compact ? 1.5 : 2 }}>
            <Box
              component="ol"
              sx={{
                '& li': { overflowWrap: 'anywhere' },
                '& li + li': { mt: 1 },
                m: 0,
                pl: 2.25,
              }}
            >
              {issue.steps.map(step => (
                <Typography
                  component="li"
                  key={step}
                  variant={compact ? 'body2' : 'body1'}
                  sx={{ lineHeight: 1.6 }}
                >
                  {step}
                </Typography>
              ))}
            </Box>
          </AccordionDetails>
        </Accordion>
      ))}
    </Stack>
  );
};
