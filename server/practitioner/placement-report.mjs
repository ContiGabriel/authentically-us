import PDFDocument from 'pdfkit';

const displayDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'Europe/London',
});

export const renderReport = (name, from, to, rows, minutes) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ info: { Title: 'Placement hours' }, margin: 48, size: 'A4' });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.fillColor('#0b3537').fontSize(23).text('Placement hours');
    doc
      .moveDown(0.6)
      .fillColor('#222222')
      .fontSize(12)
      .text(name)
      .text(from + ' to ' + to);
    doc
      .moveDown()
      .fontSize(14)
      .text(Math.floor(minutes / 60) + ' hours ' + (minutes % 60) + ' minutes approved');
    doc.moveDown().fontSize(11);
    if (!rows.length) doc.text('No approved entries for this period.');
    for (const row of rows) {
      doc.text(
        displayDate.format(new Date(row.starts)) +
          '  |  ' +
          row.activity +
          '  |  ' +
          row.minutes +
          ' min total' +
          (row.adminMinutes
            ? ` (${row.contactMinutes} min client contact + ${row.adminMinutes} min admin)`
            : ''),
      );
      doc.moveDown(0.3);
    }
    doc.end();
  });
