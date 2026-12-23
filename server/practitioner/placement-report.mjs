// PDFKit requires literal colours for the printable report.
import { printBrand as brand } from '../../src/theme/tokens.ts';
import { readBusinessDetails } from '../business-details.mjs';
import { readFile } from 'node:fs/promises';
import PDFDocument from 'pdfkit';

const logoPath = new URL('../../src/assets/logo-pink-160.png', import.meta.url);
const margin = 48;
const displayDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'Europe/London',
});
const formatDay = day => displayDate.format(new Date(day + 'T12:00:00Z'));
const duration = minutes => Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min';
const reportTypes = {
  placement: {
    empty: 'No approved entries for this period.',
    entries: 'Approved entries',
    title: 'Placement hours report',
    total: 'Total approved placement hours',
  },
  work: {
    empty: 'No confirmed entries for this period.',
    entries: 'Confirmed entries',
    title: 'Work hours report',
    total: 'Total confirmed work hours',
  },
};

const reportWidth = doc => doc.page.width - margin * 2;
const footerHeight = (doc, details) => {
  const width = reportWidth(doc) - 46;
  doc.font('Helvetica-Bold').fontSize(9);
  const nameHeight = doc.heightOfString(details.name, { width });
  doc.font('Helvetica').fontSize(8.5);
  const contactHeight = [
    details.addressLine1,
    details.addressLine2,
    details.email,
    details.phone,
  ].reduce((total, line) => total + doc.heightOfString(line, { width }), 0);
  return 88 + nameHeight + contactHeight;
};

const reportHeader = (
  doc,
  name,
  period,
  minutes,
  entryCount,
  continuation,
  organisation,
  labels,
) => {
  const width = reportWidth(doc);
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor(brand.accent)
    .text(organisation, margin, margin, { width });
  doc
    .moveDown(0.55)
    .fontSize(continuation ? 19 : 25)
    .fillColor(brand.ink)
    .text(labels.title, { width });
  doc
    .moveDown(0.7)
    .font('Helvetica')
    .fontSize(10)
    .fillColor(brand.muted)
    .text('Practitioner', { width });
  doc.font('Helvetica-Bold').fontSize(12).fillColor(brand.ink).text(name, { width });
  doc.moveDown(0.45).font('Helvetica').fontSize(10).fillColor(brand.muted);
  doc.text('Reporting period', { width });
  doc.font('Helvetica-Bold').fontSize(11).fillColor(brand.ink).text(period, { width });
  if (continuation) return doc.y + 18;

  const summaryY = doc.y + 18;
  const summaryHeight = 72;
  doc.roundedRect(margin, summaryY, width, summaryHeight, 6).fill(brand.summary);
  doc.font('Helvetica').fontSize(10).fillColor(brand.muted);
  doc.text(labels.total, margin + 16, summaryY + 13, { width: width / 2 });
  doc.font('Helvetica-Bold').fontSize(23).fillColor(brand.accent);
  doc.text(duration(minutes), margin + 16, summaryY + 29, { width: width / 2 });
  const summaryX = margin + width * 0.62;
  doc.font('Helvetica').fontSize(10).fillColor(brand.muted);
  doc.text(labels.entries, summaryX, summaryY + 13, { width: width * 0.38 - 16 });
  doc.font('Helvetica-Bold').fontSize(23).fillColor(brand.accent);
  doc.text(String(entryCount), summaryX, summaryY + 29, { width: width * 0.38 - 16 });
  return summaryY + summaryHeight + 22;
};

const tableColumns = doc => {
  const dateWidth = 82;
  const numericWidth = 60;
  return [
    { label: 'Date', width: dateWidth },
    { label: 'Activity', width: reportWidth(doc) - dateWidth - numericWidth * 3 },
    { align: 'right', label: 'Contact (min)', width: numericWidth },
    { align: 'right', label: 'Admin (min)', width: numericWidth },
    { align: 'right', label: 'Total (min)', width: numericWidth },
  ];
};

const writeCells = (doc, columns, values, y, padding = 8) => {
  let x = margin;
  for (const [index, column] of columns.entries()) {
    doc.text(String(values[index]), x + padding, y, {
      align: column.align || 'left',
      width: column.width - padding * 2,
    });
    x += column.width;
  }
};

const tableHeader = (doc, columns, y) => {
  const height = 34;
  doc.rect(margin, y, reportWidth(doc), height).fill(brand.accent);
  doc.font('Helvetica-Bold').fontSize(9).fillColor(brand.white);
  writeCells(
    doc,
    columns,
    columns.map(column => column.label),
    y + 8,
  );
  return y + height;
};

const writeFooter = (doc, logo, pageNumber, pageCount, details, footerSpace) => {
  const y = doc.page.height - footerSpace;
  const textX = margin + 46;
  const width = reportWidth(doc);
  doc
    .moveTo(margin, y)
    .lineTo(margin + width, y)
    .lineWidth(0.7)
    .stroke(brand.border);
  doc.image(logo, margin, y + 13, { fit: [34, 34] });
  doc.font('Helvetica-Bold').fontSize(9).fillColor(brand.ink);
  doc.text(details.name, textX, y + 12, { width: width - 46 });
  doc.font('Helvetica').fontSize(8.5).fillColor(brand.muted);
  doc.text(details.addressLine1, textX, doc.y + 2, { width: width - 46 });
  doc.text(details.addressLine2, textX, doc.y, { width: width - 46 });
  doc.text(details.email, textX, doc.y + 2, { width: width - 46 });
  doc.text(details.phone, textX, doc.y, { width: width - 46 });
  doc.text('Page ' + pageNumber + ' of ' + pageCount, margin, doc.page.height - 65, {
    align: 'right',
    width,
  });
};

export const renderReport = async (name, from, to, rows, minutes, type = 'placement') => {
  const labels = reportTypes[type];
  const logo = await readFile(logoPath);
  const { details } = await readBusinessDetails();
  const organisation = details.name;
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      bufferPages: true,
      info: { Author: organisation, Title: labels.title },
      margin,
      size: 'A4',
    });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    const period = formatDay(from) + ' to ' + formatDay(to);
    const columns = tableColumns(doc);
    const footerSpace = footerHeight(doc, details);
    const contentBottom = doc.page.height - footerSpace - 10;
    let y = reportHeader(doc, name, period, minutes, rows.length, false, organisation, labels);
    y = tableHeader(doc, columns, y);
    const nextPage = () => {
      doc.addPage();
      y = reportHeader(doc, name, period, minutes, rows.length, true, organisation, labels);
      y = tableHeader(doc, columns, y);
    };
    let contactTotal = 0;
    let adminTotal = 0;
    for (const [index, row] of rows.entries()) {
      const total = Number(row.minutes);
      const admin = Number(row.adminMinutes || 0);
      const contact = Number(row.contactMinutes ?? total - admin);
      const activity = String(row.activity || '-');
      doc.font('Helvetica').fontSize(10);
      const height = Math.max(
        24,
        doc.heightOfString(activity, {
          width: columns[1].width - 16,
        }) + 12,
      );
      const totalRowHeight = index === rows.length - 1 ? 34 : 0;
      if (y + height + totalRowHeight > contentBottom) nextPage();
      if (index % 2 === 0) doc.rect(margin, y, reportWidth(doc), height).fill(brand.stripe);
      doc.font('Helvetica').fontSize(10).fillColor(brand.ink);
      writeCells(
        doc,
        columns,
        [displayDate.format(new Date(row.starts)), activity, contact, admin, total],
        y + 6,
      );
      y += height;
      doc
        .moveTo(margin, y)
        .lineTo(margin + reportWidth(doc), y)
        .lineWidth(0.4)
        .stroke(brand.border);
      contactTotal += contact;
      adminTotal += admin;
    }
    if (!rows.length) {
      doc.font('Helvetica').fontSize(11).fillColor(brand.muted);
      doc.text(labels.empty, margin + 8, y + 12, {
        width: reportWidth(doc) - 16,
      });
      y += 40;
    }
    if (y + 34 > contentBottom) nextPage();
    doc.rect(margin, y, reportWidth(doc), 34).fill(brand.summary);
    doc.font('Helvetica-Bold').fontSize(10).fillColor(brand.ink);
    writeCells(doc, columns, ['', 'Period total', contactTotal, adminTotal, minutes], y + 11);
    const pages = doc.bufferedPageRange();
    for (let page = pages.start; page < pages.start + pages.count; page++) {
      doc.switchToPage(page);
      writeFooter(doc, logo, page + 1, pages.count, details, footerSpace);
    }
    doc.end();
  });
};
