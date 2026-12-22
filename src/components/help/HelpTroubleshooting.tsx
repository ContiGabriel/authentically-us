import { brand } from '../../theme/tokens';
import ExpandMore from '@mui/icons-material/ExpandMore';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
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
  const orderedIssues = selected
    ? [selected, ...issues.filter(issue => issue.id !== selected.id)]
    : issues;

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
        <Stack spacing={0.75}>
          {orderedIssues.map(issue => (
            <Accordion
              key={issue.id}
              defaultExpanded={issue.id === selectedIssue}
              disableGutters
              elevation={0}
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
      </AccordionDetails>
    </Accordion>
  );
};
