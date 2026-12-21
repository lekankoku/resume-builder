import { describe, expect, it } from 'vitest';
import { createCoverLetter, updateCoverLetterField, withCoverLetterDefaults } from './CoverLetter';

describe('CoverLetter', () => {
  it('starts empty, with no date', () => {
    expect(createCoverLetter()).toEqual({
      subject: '',
      recipientName: '',
      recipientTitle: '',
      companyAddress: '',
      body: '',
    });
  });

  it('drops the date from a letter saved before dates were removed', () => {
    // Given
    const body = crypto.randomUUID();
    const saved = { ...createCoverLetter(), body, date: crypto.randomUUID() };

    // When
    const letter = withCoverLetterDefaults(saved);

    // Then
    expect(letter).toEqual({ ...createCoverLetter(), body });
  });

  it('updates a single field without mutating the original', () => {
    const letter = createCoverLetter();
    const body = crypto.randomUUID();

    const updated = updateCoverLetterField(letter, 'body', body);

    expect(updated).toEqual({ ...letter, body });
    expect(letter.body).toBe('');
  });
});
