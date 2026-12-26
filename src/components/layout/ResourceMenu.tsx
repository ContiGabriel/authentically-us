import { resourceGroups, resourceGuides } from '../../routes/resourceGuides';
import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import { compactHeaderMedia } from './headerStyles';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export const ResourceMenu = ({ onSelect, path }: { onSelect: () => void; path: string }) => {
  const { t } = useTranslation();
  const compact = useMediaQuery(compactHeaderMedia);
  const [expanded, setExpanded] = useState(
    () => resourceGroups.find(group => group.paths.some(guide => guide === path))?.key,
  );
  return (
    <>
      <Link to={routePaths.resources} onClick={onSelect} activeOptions={{ exact: true }}>
        {t('resourceGuides.allResources')}
      </Link>
      {resourceGroups.map(({ key, paths }) => {
        const label = t('resourceGuides.groups.' + key);
        const open = expanded === key;
        const id = 'resources-' + key;
        return (
          <Box key={key} sx={{ borderTop: `1px solid ${brand.border}`, mt: 0.5 }}>
            {compact ? (
              <ButtonBase
                aria-controls={id}
                aria-expanded={open}
                onClick={() => setExpanded(open ? undefined : key)}
                sx={{
                  color: brand.teal,
                  fontWeight: 700,
                  justifyContent: 'space-between',
                  minHeight: 44,
                  px: 1.5,
                  textAlign: 'left',
                  width: '100%',
                }}
              >
                {label}
                <ExpandMore sx={{ transform: open ? 'rotate(180deg)' : 'none' }} />
              </ButtonBase>
            ) : (
              <Box sx={{ color: brand.muted, fontSize: '.82rem', fontWeight: 700, pt: 1, px: 1.5 }}>
                {label}
              </Box>
            )}
            <Box
              id={id}
              hidden={compact && !open}
              role="group"
              aria-label={label}
              sx={{ pl: compact ? 1.5 : 0 }}
            >
              {paths.map(guide => (
                <Link key={guide} to={guide} onClick={onSelect} activeOptions={{ exact: true }}>
                  {t(resourceGuides[guide].content + '.menuLabel')}
                </Link>
              ))}
            </Box>
          </Box>
        );
      })}
    </>
  );
};
