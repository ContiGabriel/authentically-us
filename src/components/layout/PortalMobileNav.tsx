import { routePaths } from '../../routes/routePaths';
import { brand } from '../../theme/tokens';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { Link } from '@tanstack/react-router';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

type RoutePath = (typeof routePaths)[keyof typeof routePaths];
export type PortalMobileNavItem = {
  count?: number;
  description?: string;
  label: string;
  path: RoutePath;
};

export const PortalMobileNav = ({
  ariaLabel,
  currentPath,
  items,
}: {
  ariaLabel: string;
  currentPath: string;
  items: PortalMobileNavItem[];
}) => {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const menuId = useId();
  const open = Boolean(anchor);
  const currentItem = items.find(item => item.path === currentPath);
  const label = (item: PortalMobileNavItem) =>
    item.count && item.count > 0 && item.description
      ? `${item.label}, ${item.count} ${item.description}`
      : item.label;
  const countText = (count: number) => (count > 99 ? '99+' : count);

  return (
    <Box component="nav" aria-label={ariaLabel}>
      <Button
        aria-controls={open ? menuId : undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('portalNavigation.currentSection', {
          navigation: ariaLabel,
          section: currentItem ? label(currentItem) : '',
        })}
        endIcon={<ExpandMore />}
        fullWidth
        id={`${menuId}-trigger`}
        onClick={event => setAnchor(event.currentTarget)}
        sx={{
          '& .MuiButton-endIcon': { ml: 'auto' },
          bgcolor: brand.tint,
          borderColor: brand.border,
          color: brand.teal,
          gap: 1,
          justifyContent: 'flex-start',
          minHeight: 46,
          textAlign: 'start',
          textTransform: 'none',
        }}
        variant="outlined"
      >
        {currentItem?.label ?? ''}
        {currentItem && (currentItem.count ?? 0) > 0 && (
          <Chip
            aria-hidden
            color="warning"
            label={countText(currentItem.count ?? 0)}
            size="small"
          />
        )}
      </Button>
      <Menu
        anchorEl={anchor}
        anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
        open={open}
        onClose={() => setAnchor(null)}
        slotProps={{
          list: { 'aria-labelledby': `${menuId}-trigger`, id: menuId },
          paper: { sx: { minWidth: 'min(16rem, calc(100vw - 2rem))', mt: 0.5 } },
        }}
      >
        {items.map(item => (
          <MenuItem
            aria-current={currentPath === item.path ? 'page' : undefined}
            aria-label={label(item)}
            component={Link}
            key={item.path}
            onClick={() => setAnchor(null)}
            selected={currentPath === item.path}
            sx={{
              gap: 1.5,
              justifyContent: 'space-between',
              minHeight: 44,
              whiteSpace: 'normal',
            }}
            to={item.path}
          >
            {item.label}
            {(item.count ?? 0) > 0 && (
              <Chip aria-hidden color="warning" label={countText(item.count ?? 0)} size="small" />
            )}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
};
