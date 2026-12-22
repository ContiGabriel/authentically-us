import { accountHelp } from './accountHelp.ts';
import { adminHelp } from './adminHelp.ts';
import { clientBookingHelp } from './clientBookingHelp.ts';
import { practiceHelp } from './practiceHelp.ts';
import type { HelpCategory, HelpIssue, HelpRole, HelpTopic } from './helpTypes';

export const helpCategories: Record<HelpCategory, string> = {
  account: 'Account & getting started',
  management: 'Practice management',
  practice: 'My practice',
  settings: 'Settings & setup',
};

const topics = [...accountHelp, ...practiceHelp, clientBookingHelp, ...adminHelp];
const searchStopWords = new Set([
  'a',
  'an',
  'the',
  'how',
  'do',
  'does',
  'i',
  'my',
  'to',
  'can',
  'you',
  'your',
  'is',
  'are',
  'what',
  'why',
  'when',
  'where',
  'should',
  'could',
  'would',
  'will',
  'please',
  'with',
  'for',
  'of',
  'in',
  'on',
  'and',
  'we',
  'it',
  'be',
  'has',
  'have',
  'been',
  'then',
  'try',
  'check',
  'if',
  'still',
  'this',
  'that',
  'from',
  'by',
  'as',
  'at',
  'or',
  'there',
  'ask',
  't',
  's',
]);

export const topicsForRole = (role: HelpRole) => topics.filter(topic => topic.roles.includes(role));

const searchWords = (query: string) =>
  query
    .toLocaleLowerCase('en-GB')
    .replace(/[’']/g, '')
    .replace(/\b(?:cant|cannot|couldnt|couldnot|wont|wouldnt|doesnt|dont|isnt|arent|ive|im)\b/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(word => word && !searchStopWords.has(word));

const issueText = (issue: HelpIssue) =>
  [issue.title, issue.keywords, ...issue.steps].join(' ').toLocaleLowerCase('en-GB');

const matches = (text: string, words: string[]) => words.every(word => text.includes(word));

export const matchingHelpIssue = (topic: HelpTopic, query: string) => {
  const words = searchWords(query);
  if (!words.length) return undefined;
  return topic.issues
    ?.filter(issue => matches(issueText(issue), words))
    .map(issue => ({
      issue,
      rank: words.reduce(
        (score, word) =>
          score +
          (issue.title.toLocaleLowerCase('en-GB').includes(word) ? 4 : 0) +
          (issue.keywords?.toLocaleLowerCase('en-GB').includes(word) ? 2 : 0),
        0,
      ),
    }))
    .sort((first, second) => second.rank - first.rank)[0]?.issue;
};

export const findHelpTopics = (available: HelpTopic[], query: string, category?: HelpCategory) => {
  const words = searchWords(query);
  return available
    .filter(topic => {
      if (category && topic.category !== category) return false;
      const searchable = [
        topic.title,
        topic.summary,
        helpCategories[topic.category],
        topic.keywords,
        ...topic.steps,
        topic.note,
        ...(topic.issues ?? []).map(issueText),
      ]
        .join(' ')
        .toLocaleLowerCase('en-GB');
      return matches(searchable, words);
    })
    .sort((first, second) => {
      if (!words.length) return 0;
      const rank = (topic: HelpTopic) =>
        (matchingHelpIssue(topic, query) ? 5 : 0) +
        words.filter(word => topic.title.toLocaleLowerCase('en-GB').includes(word)).length * 2;
      return rank(second) - rank(first);
    });
};
