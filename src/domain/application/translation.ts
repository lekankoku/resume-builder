import { CoverLetter } from '../coverLetter/CoverLetter';
import { DocumentLanguage, LANGUAGE_NAMES } from '../resume/documentLanguage';
import { Profile, Resume } from '../resume/Resume';
import { applyProfile } from '../resume/resumeOperations';
import { JobApplication, saveVersion } from './JobApplication';

export interface TranslatableCv {
  resume: Resume;
  coverLetter: CoverLetter;
}

const mapTexts = ({ resume, coverLetter }: TranslatableCv, profile: Profile, translate: (text: string) => string): TranslatableCv => {
  const text = (value: string) => (value.trim() ? translate(value) : value);
  const texts = (values: string[]) => values.map(text);
  const { residence, nationality } = applyProfile(resume, profile).personal;
  return {
    resume: {
      ...resume,
      personal: { ...resume.personal, title: text(resume.personal.title), currentRole: text(resume.personal.currentRole) },
      profileOverrides: { residence: text(residence), nationality: text(nationality) },
      experiences: resume.experiences.map((exp) => {
        const location = text(exp.location);
        const role = text(exp.role);
        const earlierRoles = exp.earlierPositions.map((position) => text(position.role));
        return {
          ...exp,
          location,
          role,
          earlierPositions: exp.earlierPositions.map((position, i) => ({ ...position, role: earlierRoles[i] })),
          bullets: texts(exp.bullets),
          ...(exp.customRole?.trim() ? { customRole: role } : {}),
          translation: { role, location, earlierRoles },
        };
      }),
      projects: resume.projects.map((proj) => ({ ...proj, company: text(proj.company), title: text(proj.title), scope: text(proj.scope), bullets: texts(proj.bullets) })),
      volunteering: resume.volunteering.map((item) => ({
        ...item,
        organization: text(item.organization),
        location: text(item.location),
        role: text(item.role),
        bullets: texts(item.bullets),
      })),
      education: resume.education.map((edu) => ({
        ...edu,
        institution: text(edu.institution),
        location: text(edu.location),
        degree: text(edu.degree),
        bullets: texts(edu.bullets),
      })),
      abilities: resume.abilities.map((ability) => ({ ...ability, title: text(ability.title), bullets: texts(ability.bullets) })),
      crossFunctional: { title: text(resume.crossFunctional.title), bullets: texts(resume.crossFunctional.bullets) },
      technicalProficiency: resume.technicalProficiency.map((tp) => ({ ...tp, category: text(tp.category) })),
      languages: resume.languages.map((lang) => ({ ...lang, name: text(lang.name), level: text(lang.level) })),
      references: resume.references.map((ref) => ({ ...ref, role: text(ref.role), company: text(ref.company) })),
    },
    coverLetter: {
      ...coverLetter,
      subject: text(coverLetter.subject),
      recipientTitle: text(coverLetter.recipientTitle),
      companyAddress: text(coverLetter.companyAddress),
      body: text(coverLetter.body),
    },
  };
};

export const translatableTexts = (cv: TranslatableCv, profile: Profile): string[] => {
  const found: string[] = [];
  mapTexts(cv, profile, (value) => {
    found.push(value);
    return value;
  });
  return found;
};

export const applyTranslation = (cv: TranslatableCv, profile: Profile, translated: string[]): TranslatableCv => {
  let next = 0;
  return mapTexts(cv, profile, () => translated[next++]);
};

export const translationOffer = (application: JobApplication): { language: DocumentLanguage; needed: boolean } | null => {
  if (!application.hasCv) return null;
  const language = application.language ?? 'en';
  const needed = language !== (application.contentLanguage ?? 'en');
  return { language: needed ? language : 'de', needed };
};

export const translateApplication = (
  application: JobApplication,
  source: TranslatableCv,
  profile: Profile,
  translated: string[],
  language: DocumentLanguage,
  now: Date,
  versionId: string,
): JobApplication => ({
  ...saveVersion(application, `Before translating to ${LANGUAGE_NAMES[language]}`, now, versionId),
  ...applyTranslation(source, profile, translated),
  language,
  contentLanguage: language,
});
