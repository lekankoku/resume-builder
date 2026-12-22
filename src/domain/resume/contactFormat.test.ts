import { describe, expect, it } from 'vitest';
import { campaignSlug, cleanPhone, cleanUrl, displayUrl, goUrl, referenceDestination } from './contactFormat';

describe('contactFormat', () => {
  describe('cleanUrl', () => {
    it('unwraps markdown links', () => {
      expect(cleanUrl('[my site](https://example.com/me)')).toBe('https://example.com/me');
    });

    it('trims plain urls', () => {
      expect(cleanUrl('  https://example.com  ')).toBe('https://example.com');
    });

    it('returns an empty string for empty input', () => {
      expect(cleanUrl('')).toBe('');
    });
  });

  describe('cleanPhone', () => {
    it('keeps digits and the leading plus only', () => {
      expect(cleanPhone('+49 (176) 879-22820')).toBe('+4917687922820');
    });

    it('returns an empty string for empty input', () => {
      expect(cleanPhone('')).toBe('');
    });
  });

  describe('displayUrl', () => {
    it('strips protocol, www and trailing slash', () => {
      expect(displayUrl('https://www.linkedin.com/in/someone/')).toBe('linkedin.com/in/someone');
    });

    it('strips markdown wrapping before formatting', () => {
      expect(displayUrl('[x](http://example.com/)')).toBe('example.com');
    });

    it('returns an empty string for empty input', () => {
      expect(displayUrl('')).toBe('');
    });
  });

  describe('campaignSlug', () => {
    it('lowercases and hyphenates the company name', () => {
      expect(campaignSlug('  Emirates Group (Dubai) ')).toBe('emirates-group-dubai');
    });

    it('drops accents', () => {
      expect(campaignSlug('Zürich Versicherung')).toBe('zurich-versicherung');
    });
  });

  describe('referenceDestination', () => {
    it('uses the first name of the reference', () => {
      expect(referenceDestination(' Philip Defner ')).toBe('ref-philip');
    });
  });

  describe('goUrl', () => {
    const website = 'https://example.com/';

    it('routes the link through the go page of the website with the company as campaign', () => {
      expect(goUrl('https://linkedin.com/in/someone', website, 'linkedin', 'Emirates Group')).toBe(
        'https://example.com/go/linkedin?c=emirates-group',
      );
    });

    it('leaves out the campaign when there is no company', () => {
      expect(goUrl('https://github.com/someone', website, 'github', '')).toBe('https://example.com/go/github');
    });

    it('keeps the direct link when there is no website', () => {
      expect(goUrl('[x](https://github.com/someone)', '', 'github', 'Acme')).toBe('https://github.com/someone');
    });

    it('returns an empty string when there is no direct link', () => {
      expect(goUrl('', website, 'linkedin', 'Acme')).toBe('');
    });
  });
});
