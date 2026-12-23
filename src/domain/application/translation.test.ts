import { describe, expect, it } from 'vitest';
import { createCoverLetter } from '../coverLetter/CoverLetter';
import { Profile } from '../resume/Resume';
import { applyProfile } from '../resume/resumeOperations';
import { applyRoles, rolesFrom } from '../resume/roles';
import { aResume } from '../../testing/resumeFixture';
import { createApplication, JobApplication } from './JobApplication';
import { applyTranslation, translatableTexts, translateApplication, translationOffer } from './translation';

const uuid = () => crypto.randomUUID();

const aCv = () => ({
  resume: aResume(),
  coverLetter: { ...createCoverLetter(), subject: uuid(), companyAddress: uuid(), body: `${uuid()}\n\n${uuid()}` },
});

const aProfile = (): Profile => {
  const { title, currentRole, currentCompany, ...profile } = aResume().personal;
  return profile;
};

const anApplication = (overrides: Partial<JobApplication> = {}): JobApplication => ({
  ...createApplication({ company: uuid(), role: uuid(), postingUrl: '', appliedOn: '2026-12-19', notes: '' }, aCv(), 'Applied', new Date(), uuid()),
  ...overrides,
});

const translatedAll = (texts: string[]) => texts.map((text) => `DE ${text}`);

describe('translation', () => {
  describe('translatableTexts', () => {
    it('collects every text field of the CV and cover letter', () => {
      // Given
      const cv = aCv();
      const profile = aProfile();
      const [experience] = cv.resume.experiences;

      // When
      const texts = translatableTexts(cv, profile);

      // Then
      expect(texts).toEqual(
        expect.arrayContaining([
          cv.resume.personal.title,
          profile.residence,
          profile.nationality,
          experience.role,
          experience.location,
          experience.bullets[0],
          cv.resume.experiences[1].earlierPositions[0].role,
          cv.resume.education[0].institution,
          cv.resume.education[0].location,
          cv.resume.volunteering[0].organization,
          cv.resume.abilities[0].title,
          cv.resume.languages[0].name,
          cv.resume.languages[0].level,
          cv.resume.references[0].company,
          cv.coverLetter.subject,
          cv.coverLetter.companyAddress,
          cv.coverLetter.body,
        ]),
      );
    });

    it('leaves out names, contact details, links, dates and employment type', () => {
      // Given
      const cv = aCv();
      const profile = aProfile();
      const [experience] = cv.resume.experiences;

      // When
      const texts = translatableTexts(cv, profile);

      // Then
      [profile.name, profile.email, profile.phone, profile.linkedin, experience.company, experience.period, cv.resume.references[0].name].forEach((value) =>
        expect(texts).not.toContain(value),
      );
    });

    it('skips empty fields', () => {
      // Given
      const cv = aCv();
      cv.coverLetter.recipientTitle = '';

      // When
      const texts = translatableTexts(cv, aProfile());

      // Then
      expect(texts).not.toContain('');
    });
  });

  describe('applyTranslation', () => {
    it('puts each translated text back where it came from and keeps everything else', () => {
      // Given
      const cv = aCv();
      const profile = aProfile();

      // When
      const translated = applyTranslation(cv, profile, translatedAll(translatableTexts(cv, profile)));

      // Then
      expect(translated.resume.experiences[0].bullets[0]).toBe(`DE ${cv.resume.experiences[0].bullets[0]}`);
      expect(translated.resume.experiences[0].location).toBe(`DE ${cv.resume.experiences[0].location}`);
      expect(translated.coverLetter.body).toBe(`DE ${cv.coverLetter.body}`);
      expect(translated.resume.experiences[0].period).toBe(cv.resume.experiences[0].period);
      expect(translated.resume.personal.email).toBe(cv.resume.personal.email);
      expect(translatableTexts(translated, profile)).toEqual(translatedAll(translatableTexts(cv, profile)));
    });

    it("keeps the translated job title and location for this CV when the shared roles are applied", () => {
      // Given
      const cv = aCv();
      const profile = aProfile();
      const roles = rolesFrom(cv.resume.experiences, uuid);
      const source = { ...cv, resume: applyRoles(cv.resume, roles) };

      // When
      const translated = applyTranslation(source, profile, translatedAll(translatableTexts(source, profile)));

      // Then
      const [experience] = applyRoles(translated.resume, roles).experiences;
      expect(experience.role).toBe(`DE ${roles[0].role}`);
      expect(experience.location).toBe(`DE ${roles[0].location}`);
      expect(experience.company).toBe(roles[0].company);
    });

    it("translates this CV's own job title", () => {
      // Given
      const cv = aCv();
      const profile = aProfile();
      const roles = rolesFrom(cv.resume.experiences, uuid);
      const customRole = uuid();
      const experiences = cv.resume.experiences.map((exp, i) => (i === 0 ? { ...exp, customRole } : exp));
      const source = { ...cv, resume: applyRoles({ ...cv.resume, experiences }, roles) };

      // When
      const translated = applyTranslation(source, profile, translatedAll(translatableTexts(source, profile)));

      // Then
      const [experience, untouchedExperience] = applyRoles(translated.resume, roles).experiences;
      expect(experience.role).toBe(`DE ${customRole}`);
      expect(experience.customRole).toBe(`DE ${customRole}`);
      expect(untouchedExperience.customRole).toBeUndefined();
    });

    it('keeps the translated residence and nationality for this CV instead of the profile', () => {
      // Given
      const cv = aCv();
      const profile = aProfile();

      // When
      const translated = applyTranslation(cv, profile, translatedAll(translatableTexts(cv, profile)));

      // Then
      const { personal } = applyProfile(translated.resume, profile);
      expect(personal.residence).toBe(`DE ${profile.residence}`);
      expect(personal.nationality).toBe(`DE ${profile.nationality}`);
      expect(personal.name).toBe(profile.name);
    });
  });

  describe('translationOffer', () => {
    it('asks for a translation when a German application still has its CV in English', () => {
      // Given / When / Then
      expect(translationOffer(anApplication({ language: 'de' }))).toEqual({ language: 'de', needed: true });
    });

    it('still offers to translate a German CV again, without asking for it', () => {
      // Given / When / Then
      expect(translationOffer(anApplication({ language: 'de', contentLanguage: 'de' }))).toEqual({ language: 'de', needed: false });
    });

    it('asks for English when the application is switched back after a translation', () => {
      // Given / When / Then
      expect(translationOffer(anApplication({ language: 'en', contentLanguage: 'de' }))).toEqual({ language: 'en', needed: true });
    });

    it('offers German for an English application with an English CV, without asking for it', () => {
      // Given / When / Then
      expect(translationOffer(anApplication())).toEqual({ language: 'de', needed: false });
    });

    it('offers nothing for an application without a CV', () => {
      // Given / When / Then
      expect(translationOffer(anApplication({ language: 'de', hasCv: false }))).toBeNull();
    });
  });

  describe('translateApplication', () => {
    it('saves the original as a version, applies the translation and records the new CV language', () => {
      // Given
      const application = anApplication({ language: 'de' });
      const profile = aProfile();
      const source = { resume: application.resume, coverLetter: application.coverLetter };
      const versionId = uuid();

      // When
      const translated = translateApplication(application, source, profile, translatedAll(translatableTexts(source, profile)), 'de', new Date(), versionId);

      // Then
      expect(translated.versions).toEqual([expect.objectContaining({ id: versionId, note: 'Before translating to Deutsch', resume: application.resume })]);
      expect(translated.resume.personal.title).toBe(`DE ${application.resume.personal.title}`);
      expect(translated.contentLanguage).toBe('de');
    });

    it('switches an English application to the language it was translated to', () => {
      // Given
      const application = anApplication();
      const profile = aProfile();
      const source = { resume: application.resume, coverLetter: application.coverLetter };

      // When
      const translated = translateApplication(application, source, profile, translatableTexts(source, profile), 'de', new Date(), uuid());

      // Then
      expect(translated.language).toBe('de');
    });
  });
});
