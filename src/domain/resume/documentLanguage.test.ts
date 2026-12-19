import { describe, expect, it } from 'vitest';
import { localizeLetterDate, localizePeriod, localizeValue } from './documentLanguage';

describe('documentLanguage', () => {
  describe('localizePeriod', () => {
    it('translates month names and present into German', () => {
      // Given / When
      const period = localizePeriod('March 2021 – Present', 'de');

      // Then
      expect(period).toBe('März 2021 – heute');
    });

    it('translates both ends of a closed period', () => {
      // Given / When
      const period = localizePeriod('December 2023 – January 2026', 'de');

      // Then
      expect(period).toBe('Dezember 2023 – Januar 2026');
    });

    it('keeps the period unchanged in English', () => {
      // Given / When
      const period = localizePeriod('March 2021 – Present', 'en');

      // Then
      expect(period).toBe('March 2021 – Present');
    });

    it('keeps free text it does not recognise', () => {
      // Given
      const text = crypto.randomUUID();

      // When
      const period = localizePeriod(text, 'de');

      // Then
      expect(period).toBe(text);
    });
  });

  describe('localizeLetterDate', () => {
    it('formats an English letter date the German way', () => {
      // Given / When
      const date = localizeLetterDate('December 19, 2026', 'de');

      // Then
      expect(date).toBe('19. Dezember 2026');
    });

    it('keeps the date unchanged in English', () => {
      // Given / When
      const date = localizeLetterDate('December 19, 2026', 'en');

      // Then
      expect(date).toBe('December 19, 2026');
    });

    it('keeps a date the candidate wrote in another format', () => {
      // Given / When
      const date = localizeLetterDate('19.12.2026', 'de');

      // Then
      expect(date).toBe('19.12.2026');
    });
  });

  describe('localizeValue', () => {
    it.each([
      ['Full-time', 'Vollzeit'],
      ['Part-time', 'Teilzeit'],
      ['Native', 'Muttersprache'],
    ])('prints %s as %s in German', (value, german) => {
      // Given / When
      const printed = localizeValue(value, 'de');

      // Then
      expect(printed).toBe(german);
    });

    it('keeps the value unchanged in English', () => {
      // Given / When
      const printed = localizeValue('Full-time', 'en');

      // Then
      expect(printed).toBe('Full-time');
    });

    it('keeps a value it does not know, such as a CEFR level', () => {
      // Given / When
      const printed = localizeValue('C1', 'de');

      // Then
      expect(printed).toBe('C1');
    });
  });
});
