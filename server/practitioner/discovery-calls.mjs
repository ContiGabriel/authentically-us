import { linkId } from '../appointment-availability.mjs';
import { auditActor, recordAuditEvent } from '../audit-events.mjs';
import { withClinikoSettings } from '../cliniko.mjs';
import { readClinikoSettings, validClinikoId } from '../discovery-booking-config.mjs';
import { hasUnconfirmedDiscoveryCall, withBookingLock } from '../discovery-booking-store.mjs';
import { fromCliniko, recordId } from './cliniko-records.mjs';
import {
  activeAppointment,
  appointmentRevision,
  appointmentStatus,
  assignedPractitioner,
  getCall,
  hasLegacyAssignmentNote,
  isDiscoveryAppointment,
  practitionerHasConflict,
  removeLegacyAssignmentNote,
  sourceOf,
  transferDiscoveryCall,
  validAppointment,
} from './discovery-call-cliniko.mjs';
import {
  availablePractitioners,
  discoverySources,
  listAssignments,
  lookup,
  markSynced,
  saveAssignment,
} from './discovery-call-store.mjs';
import { randomUUID } from 'node:crypto';

const countUnassignedCalls = async sources => {
  if (!sources.size) return [200, { count: 0 }];
  const now = new Date().toISOString();
  const holdingPractitioners = [
    ...new Set([...sources.values()].map(source => source.practitioner)),
  ];
  const unassigned = new Set();
  for (let page = 1; page <= 200; page++) {
    const query = new URLSearchParams({ page: String(page), per_page: '100', sort: 'starts_at' });
    query.append('q[]', 'appointment_type_id:=' + [...sources.keys()].join(','));
    query.append('q[]', 'practitioner_id:=' + holdingPractitioners.join(','));
    query.append('q[]', 'ends_at:>' + now);
    const data = await fromCliniko('individual_appointments', query);
    for (const row of data.individual_appointments) {
      const source = sources.get(sourceOf(row));
      if (
        source &&
        validAppointment(row) &&
        activeAppointment(row) &&
        !row.did_not_arrive &&
        Date.parse(row.ends_at) > Date.parse(now) &&
        linkId(row.practitioner) === source.practitioner
      )
        unassigned.add(recordId(row));
    }
    if (!data.links?.next) return [200, { count: unassigned.size }];
  }
  throw new Error('Discovery call attention lookup exceeded its paging limit.');
};

const listCalls = async (config, url) => {
  const page = url.searchParams.get('page') || '1';
  const view = url.searchParams.get('view') || 'upcoming';
  const showCancelled = url.searchParams.get('showCancelled') ?? 'true';
  if (
    !/^[1-9]\d{0,3}$/.test(page) ||
    !['upcoming', 'history', 'attention'].includes(view) ||
    !['true', 'false'].includes(showCancelled)
  )
    return [400, { error: 'Invalid discovery call view.' }];
  const sources = await discoverySources(config);
  if (view === 'attention') return countUnassignedCalls(sources);
  if (!sources.size)
    return [200, { configured: false, hasNext: false, practitioners: [], rows: [] }];
  const query = new URLSearchParams({
    page,
    per_page: '25',
    sort: view === 'upcoming' ? 'starts_at' : 'starts_at:desc',
  });
  query.append('q[]', 'appointment_type_id:=' + [...sources.keys()].join(','));
  query.append('q[]', 'ends_at:' + (view === 'upcoming' ? '>' : '<=') + new Date().toISOString());
  query.append('q[]', showCancelled === 'true' ? 'cancelled_at:*' : 'cancelled_at:!?');
  const data = await fromCliniko('individual_appointments', query);
  const rows = data.individual_appointments.filter(
    row =>
      validAppointment(row) &&
      isDiscoveryAppointment(row, sources) &&
      !row.deleted_at &&
      !row.archived_at &&
      (showCancelled === 'true' || !row.cancelled_at),
  );
  const [assignments, practitioners] = await Promise.all([
    listAssignments(rows.map(recordId)),
    availablePractitioners(),
  ]);
  const names = new Map(practitioners.map(person => [person.id, person.name]));
  const unknown = [
    ...new Set(
      rows
        .map(row => assignedPractitioner(row, sources.get(sourceOf(row))))
        .filter(id => id && !names.has(id)),
    ),
  ];
  await Promise.allSettled(
    unknown.map(async id => {
      const person = await fromCliniko('practitioners/' + id);
      if (recordId(person) === id)
        names.set(
          id,
          [person.first_name, person.last_name].filter(Boolean).join(' ') ||
            person.display_name ||
            'Cliniko practitioner',
        );
    }),
  );
  return [
    200,
    {
      configured: true,
      hasNext: Boolean(data.links?.next),
      practitioners: practitioners.filter(
        person => ![...sources.values()].some(source => source.practitioner === person.id),
      ),
      rows: rows.map(row => {
        const id = recordId(row);
        const metadata = assignments.get(id);
        const source = sources.get(sourceOf(row));
        const practitioner = assignedPractitioner(row, source);
        return {
          adminMinutes: Number(metadata?.admin_minutes ?? source.adminMinutes),
          contactMinutes: Number(metadata?.contact_minutes ?? source.callMinutes),
          ends: row.ends_at,
          id,
          legacyAssignment:
            !practitioner &&
            metadata?.practitioner &&
            (metadata.sync_pending || hasLegacyAssignmentNote(row.notes, id))
              ? metadata.assigned_name
              : null,
          legacyPractitioner:
            !practitioner &&
            metadata?.practitioner &&
            (metadata.sync_pending || hasLegacyAssignmentNote(row.notes, id))
              ? metadata.practitioner
              : null,
          patient: row.patient_name || 'Client',
          practitioner,
          practitionerName: practitioner
            ? (names.get(practitioner) ?? 'Cliniko practitioner')
            : null,
          revision: appointmentRevision(row),
          starts: row.starts_at,
          status: appointmentStatus(row),
        };
      }),
    },
  ];
};

const assignCall = async (config, input, actor, authorise) => {
  if (
    !input ||
    typeof input.id !== 'string' ||
    !validClinikoId.test(input.id) ||
    input.action !== 'assign' ||
    typeof input.revision !== 'string' ||
    !/^[a-f0-9]{64}$/.test(input.revision) ||
    !(
      input.practitioner === null ||
      (typeof input.practitioner === 'string' && validClinikoId.test(input.practitioner))
    )
  )
    return [400, { error: 'Choose a valid discovery call and practitioner.' }];
  const result = await withBookingLock(async connection => {
    const latest = await readClinikoSettings(connection);
    if (latest.revision !== config.revision)
      return [409, { error: 'Cliniko settings changed. Reload the discovery calls.' }];
    const sources = await discoverySources(config, connection);
    const row = await getCall(input.id, sources);
    if (!row || !activeAppointment(row) || row.did_not_arrive)
      return [409, { error: 'This discovery call is no longer available to assign.' }];
    if (appointmentStatus(row) !== 'upcoming')
      return [409, { error: 'Past discovery calls cannot be reassigned or unassigned.' }];
    if (appointmentRevision(row) !== input.revision)
      return [409, { error: 'The appointment changed in Cliniko. Refresh and try again.' }];
    if (
      await hasUnconfirmedDiscoveryCall(
        connection,
        input.id,
        linkId(row.patient) ?? null,
        new Date(row.starts_at).toISOString(),
      )
    )
      return [
        409,
        {
          error:
            'This booking is awaiting confirmation. Resolve its booking review before assigning it.',
        },
      ];
    const source = sources.get(sourceOf(row));
    const target = input.practitioner ?? source.practitioner;
    const current = linkId(row.practitioner);
    if (input.practitioner && [...sources.values()].some(item => item.practitioner === target))
      return [400, { error: 'Choose an active regular practitioner.' }];
    if (!(await authorise()))
      return [403, { error: 'Only regular practitioners can manage discovery calls.' }];
    if (target !== current && (await practitionerHasConflict(row, target)))
      return [
        409,
        {
          error:
            'The destination calendar has an overlapping booking or unavailable block. Choose another practitioner.',
        },
      ];
    if (target === current && !hasLegacyAssignmentNote(row.notes, input.id))
      return [200, { ok: true }];
    const previous = await lookup(input.id, connection);
    let name = null;
    await connection.beginTransaction();
    try {
      if (!(await authorise(connection))) {
        await connection.rollback();
        return [403, { error: 'Only regular practitioners can manage discovery calls.' }];
      }
      if (input.practitioner) {
        const [[account]] = await connection.execute(
          "SELECT name FROM practitioner_portal_accounts WHERE id=? AND role='practitioner' AND disabled=FALSE AND password IS NOT NULL FOR UPDATE",
          [input.practitioner],
        );
        if (!account) {
          await connection.rollback();
          return [400, { error: 'Choose an active regular practitioner.' }];
        }
        name = account.name;
      }
      await recordAuditEvent(connection, {
        action: 'discovery-transfer-requested',
        actor: auditActor(actor),
        related: target,
        target: input.id,
      });
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    // Check again after the calendar lookup and authorisation, immediately before writing.
    const fresh = await getCall(input.id, sources);
    if (!fresh || appointmentRevision(fresh) !== input.revision)
      return [409, { error: 'The appointment changed in Cliniko. Refresh and try again.' }];
    if (appointmentStatus(fresh) !== 'upcoming')
      return [409, { error: 'Past discovery calls cannot be reassigned or unassigned.' }];
    if (!(await transferDiscoveryCall(fresh, target, sources)))
      return [
        502,
        {
          error:
            'The Cliniko assignment could not be confirmed. Refresh the discovery calls before trying again.',
        },
      ];
    const assignment = {
      admin_minutes: previous?.admin_minutes ?? source.adminMinutes,
      appointment: input.id,
      appointment_type: source.service,
      assigned_name: name,
      contact_minutes: previous?.contact_minutes ?? source.callMinutes,
      practitioner: input.practitioner,
      revision: randomUUID(),
      source_practitioner: source.practitioner,
    };
    await connection.beginTransaction();
    try {
      await saveAssignment(connection, assignment);
      await markSynced(connection, input.id, assignment.revision);
      await recordAuditEvent(connection, {
        action: input.practitioner ? 'assign-discovery-call' : 'unassign-discovery-call',
        actor: auditActor(actor),
        related: input.practitioner ?? current ?? null,
        target: input.id,
      });
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    let warning;
    try {
      const result = await fromCliniko('individual_appointments/' + input.id + '/conflicts');
      if (result.conflicts?.exist !== false)
        warning =
          'The appointment was transferred, but Cliniko reports a possible calendar conflict. Review the appointment.';
    } catch {
      warning =
        'The appointment was transferred, but its calendar conflict check could not be confirmed.';
    }
    return [200, { ok: true, ...(warning && { warning }) }];
  });
  return result ?? [409, { error: 'Discovery bookings are busy. Please try again.' }];
};

const callDetails = async (config, id, accountId) => {
  if (!validClinikoId.test(id || '')) return [400, { error: 'Invalid discovery call.' }];
  const sources = await discoverySources(config);
  const row = await getCall(id, sources);
  if (
    !row ||
    !activeAppointment(row) ||
    assignedPractitioner(row, sources.get(sourceOf(row))) !== accountId
  )
    return [403, { error: 'Only the assigned practitioner can view contact details.' }];
  const patientId = linkId(row.patient);
  if (!patientId) return [404, { error: 'Client details unavailable.' }];
  const patient = await fromCliniko('patients/' + patientId);
  const latest = await getCall(id, sources);
  if (
    recordId(patient) !== patientId ||
    !latest ||
    !activeAppointment(latest) ||
    linkId(latest.patient) !== patientId ||
    assignedPractitioner(latest, sources.get(sourceOf(latest))) !== accountId
  )
    return [403, { error: 'Client details unavailable.' }];
  return [
    200,
    {
      notes: removeLegacyAssignmentNote(latest.notes, id),
      phones: (patient.patient_phone_numbers ?? [])
        .filter(phone => phone.phone_type !== 'Fax' && typeof phone.number === 'string')
        .map(phone => ({ number: phone.number, type: phone.phone_type })),
    },
  ];
};

export const discoveryCallRoute = async ({
  account,
  authorise,
  config,
  input,
  post,
  reply,
  url,
}) => {
  if (account.role !== 'practitioner')
    return reply(403, { error: 'Discovery calls are available to regular practitioners.' });
  const result = await withClinikoSettings(config, () => {
    if (post) return assignCall(config, input, account.id, authorise);
    const id = url.searchParams.get('id');
    return id ? callDetails(config, id, account.id) : listCalls(config, url);
  });
  return reply(...result);
};
