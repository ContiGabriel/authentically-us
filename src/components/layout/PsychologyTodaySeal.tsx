import darkArtwork from '../../assets/accreditations/psychology-today-dark.svg?inline';
import lightArtwork from '../../assets/accreditations/psychology-today-light.svg?inline';
import { lightBrand } from '../../theme/tokens';
import { useCookiePreferences } from '../privacy/CookiePreferencesContext';
import Box from '@mui/material/Box';
import { useColorScheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

const profileUrl = 'https://www.psychologytoday.com/profile/1420096';
const seals = {
  dark: {
    artwork: darkArtwork,
    badge: 18,
    code: 'aHR0cHM6Ly93d3cucHN5Y2hvbG9neXRvZGF5LmNvbS9hcGkvdmVyaWZpZWQtc2VhbC9zZWFscy8xOC9wcm9maWxlLzE0MjAwOTY/Y2FsbGJhY2s9c3hjYWxsYmFjaw==',
  },
  light: {
    artwork: lightArtwork,
    badge: 12,
    code: 'aHR0cHM6Ly93d3cucHN5Y2hvbG9neXRvZGF5LmNvbS9hcGkvdmVyaWZpZWQtc2VhbC9zZWFscy8xMi9wcm9maWxlLzE0MjAwOTY/Y2FsbGJhY2s9c3hjYWxsYmFjaw==',
  },
};

export const PsychologyTodaySeal = () => {
  const { t } = useTranslation();
  const { mode, systemMode } = useColorScheme();
  const { choices } = useCookiePreferences();
  const resolvedMode = mode === 'system' ? systemMode : mode;
  if (!resolvedMode) return null;

  const { artwork, badge, code } = seals[resolvedMode];
  const label = t('siteLayout.psychologyTodayProfile');
  const background =
    resolvedMode === 'dark' ? lightBrand.psychologyTodaySealBlue : lightBrand.white;

  if (!choices.verification)
    return (
      <Box
        component="a"
        href={profileUrl}
        rel="noopener noreferrer"
        sx={{ bgcolor: background, display: 'block', height: '100%', width: '100%' }}
      >
        <Box
          alt={label}
          component="img"
          height={89}
          src={artwork}
          sx={{ display: 'block', height: '100%', objectFit: 'contain', width: '100%' }}
          width={284}
        />
      </Box>
    );

  // The official script expects an adjacent anchor and runs on DOMContentLoaded.
  const document = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src https://member.psychologytoday.com https://www.psychologytoday.com https://d3mmydk2yvkj9n.cloudfront.net/prod/verified-seal/latest/verified-seal-cb.min.js; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
  <style>
    html, body { background: ${background}; height: 100%; margin: 0; overflow: hidden; width: 100%; }
    .sx-verified-seal {
      align-items: center;
      background-position: center;
      background-size: contain;
      color: ${lightBrand.ink};
      display: flex;
      font-family: ${lightBrand.sans};
      font-size: 14px;
      height: 89px;
      justify-content: center;
      max-height: 100%;
      max-width: 100%;
      text-align: center;
      width: 284px;
    }
    .sx-verified-seal img { display: block; height: 100%; object-fit: contain; width: 100%; }
    .sx-verified-seal[style*="background-image"] img { visibility: hidden; }
    .sx-verified-seal:focus-visible { border-radius: 999px; outline: 2px solid currentColor; outline-offset: -8px; }
  </style>
</head>
<body>
  <!-- Professional verification provided by Psychology Today -->
  <a aria-label="${label}" href="${profileUrl}" class="sx-verified-seal" target="_top"><img alt="${label}" src="${artwork.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}" width="284" height="89"></a>
  <script type="text/javascript" src="https://member.psychologytoday.com/verified-seal.js" data-badge="${badge}" data-id="1420096" data-code="${code}"></script>
  <!-- End Verification -->
</body>
</html>`;

  return (
    <Box
      component="iframe"
      key={badge}
      loading="lazy"
      referrerPolicy="no-referrer"
      sandbox="allow-scripts allow-top-navigation-by-user-activation"
      srcDoc={document}
      sx={{
        bgcolor: background,
        border: 0,
        display: 'block',
        height: '100%',
        width: '100%',
      }}
      title={label}
    />
  );
};
