import { telephoneHref } from '../src/services/businessDetails.ts';
import { lightBrand as brand } from '../src/theme/tokens.ts';
import { readFileSync } from 'node:fs';

const logo = readFileSync(new URL('../src/assets/logo-pink-112.png', import.meta.url));
const escapeHtml = value =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export const contactEmail = ({ details, message, signIn }) => {
  const address = [details.addressLine1, details.addressLine2].join(' ');
  const link = (href, label) =>
    `<a href="${escapeHtml(href)}" style="color:${brand.teal};text-decoration:underline">${escapeHtml(label)}</a>`;
  const footer = [details.name, address, details.phone, details.email].join('\n');
  const text = [message, signIn, footer].filter(Boolean).join('\n\n');
  const html = `<!doctype html>
<html lang="en-GB">
<body style="margin:0;background:${brand.tint};font-family:Arial,sans-serif;color:${brand.ink}">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${brand.tint}">
    <tr><td align="center" style="padding:24px 12px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:${brand.white};border:1px solid ${brand.border};border-radius:16px">
        <tr><td style="padding:24px 28px;border-bottom:3px solid ${brand.sage}">
          <table role="presentation" cellspacing="0" cellpadding="0"><tr>
            <td><img src="cid:authentically-us-logo" width="44" height="44" alt="" style="display:block"></td>
            <td style="padding-left:10px;font-size:23px;letter-spacing:-1px;font-weight:bold;color:${brand.teal}">Authentically<span style="color:${brand.action}">Us</span></td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:28px;font-size:16px;line-height:1.65;overflow-wrap:anywhere">
          ${escapeHtml(message).replace(/\r\n?|\n/g, '<br>')}
          ${signIn ? `<p style="margin:24px 0 0">${link(signIn, 'Open Contact inbox')}</p>` : ''}
        </td></tr>
        <tr><td style="padding:22px 28px;background:${brand.paper};border-top:1px solid ${brand.border};font-size:14px;line-height:1.65;color:${brand.muted};overflow-wrap:anywhere">
          <strong style="color:${brand.teal}">${escapeHtml(details.name)}</strong><br>
          ${escapeHtml(address)}<br>
          ${link(telephoneHref(details.phone), details.phone)}<br>
          ${link('mailto:' + details.email, details.email)}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  return {
    attachments: [
      {
        cid: 'authentically-us-logo',
        content: logo,
        contentDisposition: 'inline',
        contentType: 'image/png',
        filename: 'authentically-us.png',
      },
    ],
    html,
    text,
  };
};
