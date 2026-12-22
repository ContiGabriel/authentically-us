import {
  findHelpTopics,
  matchingHelpIssue,
  topicsForRole,
} from '../src/components/help/helpCatalog.ts';
import assert from 'node:assert/strict';
import { test } from 'vitest';

const ids = role => topicsForRole(role).map(topic => topic.id);

test('Help guides match the available account roles', () => {
  assert.ok(ids('student').includes('placement'));
  for (const restricted of ['review', 'management', 'cliniko', 'discovery', 'supervision', 'inbox'])
    assert.ok(!ids('student').includes(restricted));
  assert.ok(ids('practitioner').includes('review'));
  assert.ok(ids('practitioner').includes('supervision'));
  assert.ok(!ids('practitioner').includes('management'));
  assert.ok(!ids('practitioner').includes('cliniko'));
  assert.ok(ids('practitionerAdmin').includes('cliniko'));
  assert.ok(ids('practitionerAdmin').includes('work'));
  assert.ok(ids('admin').includes('booking-review'));
  assert.ok(ids('admin').includes('management'));
  assert.ok(!ids('admin').includes('supervision'));
  for (const role of ['student', 'practitioner', 'practitionerAdmin', 'admin'])
    assert.equal(new Set(ids(role)).size, ids(role).length);
});

test('Every guide includes specific troubleshooting and a recoverable action', () => {
  for (const role of ['student', 'practitioner', 'practitionerAdmin', 'admin']) {
    for (const topic of topicsForRole(role)) {
      assert.ok(topic.issues?.length, topic.id);
      assert.equal(new Set(topic.issues.map(issue => issue.id)).size, topic.issues.length);
      for (const issue of topic.issues) {
        assert.ok(issue.title);
        assert.ok(issue.steps.length >= 2, issue.id);
      }
    }
  }
});

test('Pasted error messages lead directly to the relevant troubleshooting answer', () => {
  for (const [role, message, topicId, issueId] of [
    [
      'student',
      'Too many attempts. Please wait and try again.',
      'account-recovery',
      'too-many-attempts',
    ],
    ['student', 'No approved hours in this period', 'placement', 'no-approved-hours'],
    [
      'practitioner',
      'This schedule overlaps an appointment already recorded for this supervisor.',
      'supervision',
      'overlapping-schedule',
    ],
    [
      'practitioner',
      'The destination calendar has an overlapping booking or unavailable block.',
      'discovery',
      'calendar-conflict',
    ],
    ['admin', 'Cliniko rejected the API key.', 'cliniko', 'api-rejected'],
    [
      'admin',
      'Business details have changed. Reload settings before saving again.',
      'business',
      'details-changed',
    ],
    ['admin', 'This reset link is no longer valid', 'account-recovery', 'expired-reset'],
  ]) {
    const match = findHelpTopics(topicsForRole(role), message).find(topic => topic.id === topicId);
    assert.ok(match, message);
    assert.equal(matchingHelpIssue(match, message)?.id, issueId, message);
  }
  assert.deepEqual(findHelpTopics(topicsForRole('student'), 'Cliniko rejected the API key'), []);
});

test('Search finds instructions, question phrases and topic keywords within the account role', () => {
  const students = topicsForRole('student');
  assert.ok(
    findHelpTopics(students, 'How do I download my PDF?').some(topic => topic.id === 'placement'),
  );
  assert.deepEqual(findHelpTopics(students, 'API key'), []);
  const practitioners = topicsForRole('practitioner');
  assert.ok(
    findHelpTopics(practitioners, 'recurring supervisor').some(topic => topic.id === 'supervision'),
  );
  assert.ok(
    findHelpTopics(practitioners, 'assign discovery call').some(topic => topic.id === 'discovery'),
  );
  assert.deepEqual(findHelpTopics(practitioners, 'supervision', 'settings'), []);
  assert.deepEqual(findHelpTopics(practitioners, 'unmatched nonsense'), []);
});
