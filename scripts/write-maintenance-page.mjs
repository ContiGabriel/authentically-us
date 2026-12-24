import { darkBrand, lightBrand } from '../src/theme/tokens.ts';
import { readFile, writeFile } from 'node:fs/promises';

const asset = async path => (await readFile(new URL(path, import.meta.url))).toString('base64');

// Two identical cycles let each layer move by one wavelength without a visible jump.
const wave = Array.from({ length: 81 }, (_, i) => {
  const height = 28 + 20 * Math.sin((i * Math.PI) / 20);
  return `${i * 1.25}% ${height.toFixed(2)}%`;
}).join(', ');

export const writeMaintenancePage = async dist => {
  const [logo, sans, serif] = await Promise.all([
    asset('../src/assets/logo-pink-112.png'),
    asset('../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2'),
    asset('../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2'),
  ]);
  const page = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Website maintenance | Authentically Us</title>
  <style>
    @font-face { font-family: "DM Sans Variable"; src: url(data:font/woff2;base64,${sans}); font-weight: 100 900; }
    @font-face { font-family: "Fraunces Variable"; src: url(data:font/woff2;base64,${serif}); font-weight: 100 900; }
    :root {
      color-scheme: light dark;
      --paper: ${lightBrand.paper};
      --title: ${lightBrand.teal};
      --text: ${lightBrand.ink};
      --accent: ${lightBrand.action};
      --button: ${lightBrand.white};
      --wave: ${lightBrand.sage};
      --sea: ${lightBrand.tealSurface};
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --paper: ${darkBrand.paper};
        --title: ${darkBrand.teal};
        --text: ${darkBrand.ink};
        --accent: ${darkBrand.action};
        --button: ${darkBrand.paper};
        --wave: ${darkBrand.surface};
        --sea: ${darkBrand.tealSurface};
      }
    }
    body {
      margin: 0;
      background: var(--paper);
      color: var(--text);
      font: 1.125rem/1.6 ${lightBrand.sans};
      text-align: center;
    }
    main {
      min-height: 100svh;
      display: grid;
      place-items: center;
      position: relative;
      isolation: isolate;
      overflow: clip;
    }
    main::before, main::after {
      content: "";
      position: absolute;
      z-index: -1;
      width: 200%;
      height: 18%;
      bottom: 0;
      left: 0;
      clip-path: polygon(${wave}, 100% 100%, 0 100%);
      background: var(--wave);
    }
    main::after { height: 13%; background: var(--sea); transform: translateX(-25%); }
    @media (prefers-reduced-motion: no-preference) {
      main::before { animation: drift 22s linear infinite; }
      main::after { animation: drift 16s linear infinite reverse; animation-delay: -4s; }
    }
    @keyframes drift { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    section { padding: 3rem 1.25rem 20vh; }
    header { display: flex; align-items: center; justify-content: center; gap: .65rem; color: var(--title); font-weight: 750; font-size: 1.45rem; letter-spacing: -.04em; }
    span { color: var(--accent); }
    h1 { margin: 2.5rem auto 1rem; color: var(--title); font: 550 clamp(2.4rem, 5.5vw, 4.6rem)/1.1 ${lightBrand.serif}; letter-spacing: -.045em; text-wrap: balance; }
    p { max-width: 40ch; margin: 0 auto 1.8rem; text-wrap: balance; }
    a { display: inline-block; background: var(--accent); color: var(--button); padding: .7rem 1.65rem; border-radius: .85rem; font-weight: 650; text-decoration: none; }
    a:hover { text-decoration: underline; }
    a:focus-visible { outline: 3px solid var(--title); outline-offset: 5px; }
  </style>
</head>
<body>
  <main>
    <section>
      <header><img src="data:image/png;base64,${logo}" alt="" width="52" height="52"><div>Authentically<span>Us</span></div></header>
      <h1>We’ll be back shortly</h1>
      <p>We’re updating our website. Please try again in a few minutes.</p>
      <a href="/">Try again</a>
    </section>
  </main>
</body>
</html>`;
  await writeFile(new URL('maintenance.html', dist), page);
};
