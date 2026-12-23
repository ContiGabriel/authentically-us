import { darkBrand, lightBrand } from '../src/theme/tokens.ts';
import assert from 'node:assert/strict';
import { test } from 'vitest';

const luminance = hex => {
  const value = hex.slice(1);
  const rgb =
    value.length === 3 ? [...value].map(channel => channel.repeat(2)) : value.match(/../g);
  const channels = rgb.map(channel => {
    const component = parseInt(channel, 16) / 255;
    return component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const checkContrast = (palette, foreground, background, minimum) => {
  const lighter = Math.max(luminance(palette[foreground]), luminance(palette[background]));
  const darker = Math.min(luminance(palette[foreground]), luminance(palette[background]));
  const ratio = (lighter + 0.05) / (darker + 0.05);
  assert.ok(ratio >= minimum, `${foreground} on ${background}: ${ratio.toFixed(2)} < ${minimum}`);
};

for (const [mode, palette] of Object.entries({ dark: darkBrand, light: lightBrand })) {
  test(`${mode} theme meets WCAG AA contrast for core text and controls`, () => {
    for (const background of ['paper', 'surface', 'tint']) {
      for (const foreground of ['ink', 'muted', 'action', 'teal']) {
        checkContrast(palette, foreground, background, 4.5);
      }
      for (const foreground of ['focus', 'bookingControlBorder']) {
        checkContrast(palette, foreground, background, 3);
      }
    }
    for (const background of ['primary', 'discoveryHover', 'tealSurface']) {
      checkContrast(palette, 'white', background, 4.5);
    }
    for (const foreground of ['ink', 'muted', 'action']) {
      checkContrast(palette, foreground, 'welcomeLeftWave', 4.5);
    }
  });
}
