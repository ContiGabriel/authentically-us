import { createHash } from 'node:crypto';

const choiceTypes = new Set(['checkboxes', 'radiobuttons']);
const supportedTypes = new Set(['text', 'paragraph', 'date', ...choiceTypes]);
const knownSectionFields = new Set(['name', 'description', 'questions']);
const knownQuestionFields = new Set(['name', 'type', 'required', 'answer', 'answers', 'other']);
const escapeHtml = value =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Keep rich instructions and interactive fields in Cliniko so their meaning is preserved.
const plainInstructions = value =>
  typeof value === 'string'
    ? value
        .replace(/<\/?(?:div|p)>|<br\s*\/?>/gi, '\n')
        .trim()
        .replace(/\n{3,}/g, '\n\n')
    : '';

export const nativeForm = row => {
  const sections = row.content?.sections;
  if (
    !Array.isArray(sections) ||
    !sections.length ||
    Object.keys(row.content).some(key => key !== 'sections')
  )
    return null;
  let questionCount = 0;
  const fields = [];
  for (const [sectionIndex, section] of sections.entries()) {
    if (
      !section ||
      Object.keys(section).some(key => !knownSectionFields.has(key)) ||
      (section.name != null && typeof section.name !== 'string') ||
      (section.description != null && typeof section.description !== 'string') ||
      (section.questions != null && !Array.isArray(section.questions))
    )
      return null;
    const description = plainInstructions(section.description);
    if (/[<>]|&(?:#\w+|[a-z]+);/i.test(description)) return null;
    const questions = [];
    for (const [questionIndex, question] of (section.questions ?? []).entries()) {
      if (
        !question ||
        !supportedTypes.has(question.type) ||
        typeof question.name !== 'string' ||
        !question.name.trim() ||
        Object.keys(question).some(key => !knownQuestionFields.has(key)) ||
        question.other?.enabled ||
        question.other?.selected ||
        question.answer
      )
        return null;
      if (question.required != null && typeof question.required !== 'boolean') return null;
      const field = {
        id: `${sectionIndex}-${questionIndex}`,
        label: question.name,
        required: question.required === true,
        type: question.type,
      };
      if (choiceTypes.has(question.type)) {
        if (
          !Array.isArray(question.answers) ||
          !question.answers.length ||
          question.answers.some(
            option => typeof option?.value !== 'string' || !option.value.trim() || option.selected,
          )
        )
          return null;
        field.options = question.answers.map(option => option.value);
        if (new Set(field.options).size !== field.options.length) return null;
      }
      questions.push(field);
      questionCount++;
    }
    fields.push({ description, id: String(sectionIndex), name: section.name ?? '', questions });
  }
  if (!questionCount || questionCount > 200) return null;
  const version = createHash('sha256')
    .update(JSON.stringify([row.updated_at, row.content]))
    .digest('hex');
  return { sections: fields, version };
};

const validDate = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return (
    !Number.isNaN(parsed.getTime()) &&
    !value.startsWith('0000-') &&
    parsed.toISOString().slice(0, 10) === value
  );
};

export const formSubmission = (content, form, answers) => {
  if (!answers || Array.isArray(answers) || typeof answers !== 'object') return null;
  const questions = form.sections.flatMap(section => section.questions);
  if (Object.keys(answers).some(id => !questions.some(question => question.id === id))) return null;
  const updated = structuredClone(content);
  for (const [sectionIndex, section] of form.sections.entries()) {
    for (const [questionIndex, field] of section.questions.entries()) {
      const question = updated.sections[sectionIndex].questions[questionIndex];
      const value = answers[field.id];
      if (field.options) {
        const selected = value === undefined ? [] : value;
        if (
          !Array.isArray(selected) ||
          selected.some(
            index => !Number.isInteger(index) || index < 0 || index >= field.options.length,
          ) ||
          new Set(selected).size !== selected.length ||
          (field.type === 'radiobuttons' && selected.length > 1) ||
          (field.required && !selected.length)
        )
          return null;
        question.answers.forEach((option, index) => {
          if (selected.includes(index)) option.selected = true;
          else delete option.selected;
        });
      } else {
        if (value !== undefined && typeof value !== 'string') return null;
        const answer = value?.trim() ?? '';
        if (
          (field.required && !answer) ||
          answer.length > 255 ||
          (answer && field.type === 'date' && !validDate(answer))
        )
          return null;
        if (answer)
          question.answer =
            field.type === 'paragraph' ? escapeHtml(answer).replace(/\r?\n/g, '<br>') : answer;
        else delete question.answer;
      }
    }
  }
  return updated;
};
