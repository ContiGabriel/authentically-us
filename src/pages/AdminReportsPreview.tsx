import { SelectField } from '../components/SelectField';
import { routePaths } from '../routes/routePaths';
import {
  DetailActions,
  DetailCard,
  PageSection,
  PortalHeading,
  TextLink,
} from '../theme/contentStyles';
import {
  ReportControls,
  ReportMetrics,
  ReportTable,
  ReportTableWrap,
} from '../theme/previewStyles';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

type ReportRow = {
  attended: number;
  booked: number;
  cancelled: number;
  invoiced: number;
  paid: number;
  service: string;
};
type TotalKey = Exclude<keyof ReportRow, 'service'>;

const sampleReports: Record<'November 2026' | 'October 2026', ReportRow[]> = {
  'November 2026': [
    {
      attended: 20,
      booked: 24,
      cancelled: 4,
      invoiced: 0,
      paid: 0,
      service: 'adminReportsPreview.initialConsultation',
    },
    {
      attended: 29,
      booked: 32,
      cancelled: 3,
      invoiced: 870,
      paid: 810,
      service: 'adminReportsPreview.reducedCostCounselling',
    },
    {
      attended: 38,
      booked: 42,
      cancelled: 4,
      invoiced: 2280,
      paid: 2160,
      service: 'adminReportsPreview.privateCounselling',
    },
  ],
  'October 2026': [
    {
      attended: 17,
      booked: 18,
      cancelled: 1,
      invoiced: 0,
      paid: 0,
      service: 'adminReportsPreview.initialConsultation',
    },
    {
      attended: 26,
      booked: 28,
      cancelled: 2,
      invoiced: 780,
      paid: 750,
      service: 'adminReportsPreview.reducedCostCounselling',
    },
    {
      attended: 35,
      booked: 38,
      cancelled: 3,
      invoiced: 2100,
      paid: 2040,
      service: 'adminReportsPreview.privateCounselling',
    },
  ],
};

type ReportMonth = keyof typeof sampleReports;
const monthKeys: Record<ReportMonth, string> = {
  'November 2026': 'adminReportsPreview.months.november2026',
  'October 2026': 'adminReportsPreview.months.october2026',
};

export default function AdminReportsPreview() {
  const { i18n, t } = useTranslation();
  const money = new Intl.NumberFormat(i18n.language, { currency: 'GBP', style: 'currency' });

  const [month, setMonth] = useState<ReportMonth>('November 2026');
  const [report, setReport] = useState<'appointments' | 'billing'>('appointments');
  const rows = sampleReports[month];
  const total = (key: TotalKey) => rows.reduce((sum, row) => sum + row[key], 0);
  const metrics: [string, number | string][] =
    report === 'appointments'
      ? [
          [t('adminReportsPreview.booked'), total('booked')],
          [t('adminReportsPreview.attended'), total('attended')],
          [t('adminReportsPreview.cancelled'), total('cancelled')],
        ]
      : [
          [t('adminReportsPreview.invoiced'), money.format(total('invoiced'))],
          [t('adminReportsPreview.paid'), money.format(total('paid'))],
          [t('adminReportsPreview.outstanding'), money.format(total('invoiced') - total('paid'))],
        ];

  return (
    <PageSection aria-labelledby="reports-heading" component="section">
      <PortalHeading sx={{ marginBottom: '2rem' }}>
        <div>
          <h1 id="reports-heading">{t('adminReportsPreview.practiceReports')}</h1>
          <p>{t('adminReportsPreview.adminPreviewWithSampleDataReport')}</p>
        </div>
        <TextLink sx={{ marginTop: 0 }} to={routePaths.clientSpace}>
          {t('clientSpace.title')}
        </TextLink>
      </PortalHeading>
      <ReportControls>
        <DetailActions aria-label={t('adminReportsPreview.reportType')} role="group">
          <Button
            aria-pressed={report === 'appointments'}
            onClick={() => setReport('appointments')}
            type="button"
            variant={report === 'appointments' ? 'contained' : 'outlined'}
          >
            {t('adminReportsPreview.appointments')}
          </Button>
          <Button
            aria-pressed={report === 'billing'}
            onClick={() => setReport('billing')}
            type="button"
            variant={report === 'billing' ? 'contained' : 'outlined'}
          >
            {t('adminReportsPreview.billing')}
          </Button>
        </DetailActions>
        <SelectField
          label={t('adminReportsPreview.reportingMonth')}
          onChange={event => setMonth(event.target.value as ReportMonth)}
          value={month}
        >
          {(Object.keys(sampleReports) as ReportMonth[]).map(period => (
            <MenuItem key={period} value={period}>
              {t(monthKeys[period])}
            </MenuItem>
          ))}
        </SelectField>
      </ReportControls>
      <ReportMetrics>
        {metrics.map(([label, value]) => (
          <DetailCard key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </DetailCard>
        ))}
      </ReportMetrics>
      <ReportTableWrap aria-label={t('adminReportsPreview.reportTable')} role="region" tabIndex={0}>
        <ReportTable>
          <caption>
            {report === 'appointments'
              ? t('adminReportsPreview.appointments')
              : t('adminReportsPreview.billing')}{' '}
            {' ' + t('adminReportsPreview.byService') + ' '} {t(monthKeys[month])}
          </caption>
          <thead>
            <tr>
              <th scope="col">{t('adminReportsPreview.service')}</th>
              {metrics.map(([label]) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.service}>
                <th scope="row">{t(row.service)}</th>
                {(report === 'appointments'
                  ? [row.booked, row.attended, row.cancelled]
                  : [row.invoiced, row.paid, row.invoiced - row.paid].map(value =>
                      money.format(value),
                    )
                ).map((value, index) => (
                  <td key={metrics[index][0]}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </ReportTable>
      </ReportTableWrap>
    </PageSection>
  );
}
