import { brand } from '../../theme/tokens';
import { compactHelpDockMedia, usePortalHelp } from '../help/PortalHelpContext';
import { PortalCountPill } from './PortalCountPill';
import { PortalMobileNav, type PortalMobileNavItem } from './PortalMobileNav';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Link } from '@tanstack/react-router';
import type { SvgIconComponent } from '@mui/icons-material';
import type { Theme } from '@mui/material/styles';

export type PortalNavGroup = {
  items: (PortalMobileNavItem & { icon: SvgIconComponent })[];
  label: string;
};

export const PortalNavigation = ({
  ariaLabel,
  currentPath,
  groups,
}: {
  ariaLabel: string;
  currentPath: string;
  groups: PortalNavGroup[];
}) => {
  const desktop = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const { topic } = usePortalHelp();
  const compactDock = useMediaQuery(compactHelpDockMedia) && topic !== null;
  if (!desktop || compactDock)
    return <PortalMobileNav ariaLabel={ariaLabel} currentPath={currentPath} groups={groups} />;

  return (
    <Stack component="nav" aria-label={ariaLabel} spacing={3}>
      {groups
        .filter(group => group.items.length > 0)
        .map(group => (
          <Stack aria-label={group.label} key={group.label} role="group" spacing={0.5}>
            <Typography
              aria-hidden
              component="span"
              sx={{
                color: brand.muted,
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.05em',
                mb: 0.5,
                px: 1.5,
                textTransform: 'uppercase',
              }}
            >
              {group.label}
            </Typography>
            {group.items.map(({ icon: Icon, ...item }) => {
              const active = item.path === currentPath;
              const count = item.count ?? 0;
              return (
                <Button
                  aria-current={active ? 'page' : undefined}
                  aria-label={
                    count > 0 && item.description
                      ? `${item.label}, ${count} ${item.description}`
                      : item.label
                  }
                  component={Link}
                  key={item.path}
                  to={item.path}
                  sx={{
                    '@keyframes portalSelection': {
                      from: {
                        backgroundColor: brand.practitionerAdminSurface,
                        borderColor: 'transparent',
                        boxShadow: 'none',
                      },
                      to: {
                        backgroundColor: brand.surface,
                        borderColor: brand.border,
                        boxShadow: `0 2px 8px ${brand.panelShadow}`,
                      },
                    },
                    '@keyframes portalSelectionAccent': {
                      from: { opacity: 0, transform: 'translateY(-50%) scaleY(.5)' },
                      to: { opacity: 1, transform: 'translateY(-50%) scaleY(1)' },
                    },
                    '@media (prefers-reduced-motion: no-preference)': {
                      '&::before': {
                        animation: active ? 'portalSelectionAccent 240ms ease-out' : 'none',
                        transition: 'opacity 180ms ease-out, transform 220ms ease-out',
                      },
                      animation: active ? 'portalSelection 240ms ease-out' : 'none',
                      transition:
                        'background-color 200ms ease-out, border-color 200ms ease-out, box-shadow 200ms ease-out, color 180ms ease-out',
                    },
                    '@media (prefers-reduced-motion: reduce)': {
                      transition: 'none',
                    },
                    '&::before': {
                      bgcolor: brand.action,
                      borderRadius: 999,
                      content: '""',
                      height: '55%',
                      left: 3,
                      opacity: active ? 1 : 0,
                      position: 'absolute',
                      top: '50%',
                      transform: `translateY(-50%) scaleY(${active ? 1 : 0.5})`,
                      width: 3,
                    },
                    '&:hover': {
                      bgcolor: active ? brand.practitionerAdminSurface : brand.contentActionHover,
                      borderColor: active ? brand.action : brand.accountAvatarBorder,
                      color: active ? brand.action : brand.teal,
                    },
                    '&.Mui-focusVisible': {
                      outline: `2px solid ${brand.focus}`,
                      outlineOffset: -2,
                    },
                    bgcolor: active ? brand.surface : 'transparent',
                    border: '1px solid',
                    borderColor: active ? brand.border : 'transparent',
                    borderRadius: 1,
                    color: active ? brand.action : brand.teal,
                    fontSize: '0.9rem',
                    fontWeight: 650,
                    gap: 1,
                    justifyContent: 'flex-start',
                    lineHeight: 1.3,
                    minHeight: 44,
                    px: 1.5,
                    textAlign: 'left',
                    textTransform: 'none',
                    ...(active && {
                      boxShadow: `0 2px 8px ${brand.panelShadow}`,
                    }),
                  }}
                >
                  <Icon aria-hidden fontSize="small" sx={{ flexShrink: 0 }} />
                  <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
                    {item.label}
                  </Box>
                  {count > 0 && <PortalCountPill count={count} />}
                </Button>
              );
            })}
          </Stack>
        ))}
    </Stack>
  );
};
