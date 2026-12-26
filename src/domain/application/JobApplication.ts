import { CoverLetter, createCoverLetter, withCoverLetterDefaults } from '../coverLetter/CoverLetter';
import { DocumentLanguage } from '../resume/documentLanguage';
import { Resume } from '../resume/Resume';
import { withResumeDefaults } from '../resume/resumeOperations';
import { SuggestionSet } from './suggestions';

export interface StageChange {
  stage: string;
  changedAt: string;
}

export interface CvVersion {
  id: string;
  savedAt: string;
  note: string;
  resume: Resume;
  coverLetter: CoverLetter;
}

export interface ApplicationDetails {
  company: string;
  role: string;
  postingUrl: string;
  appliedOn: string;
  notes: string;
  jobDescription?: string;
  language?: DocumentLanguage;
}

export interface JobApplication extends ApplicationDetails {
  id: string;
  stage: string;
  stageHistory: StageChange[];
  resume: Resume;
  coverLetter: CoverLetter;
  versions: CvVersion[];
  suggestions?: SuggestionSet | null;
  hasCv: boolean;
  contentLanguage?: DocumentLanguage;
}

export interface CvSource {
  resume: Resume;
  coverLetter: CoverLetter;
  suggestions?: SuggestionSet | null;
}

export const withApplicationDefaults = (application: JobApplication): JobApplication => ({
  ...application,
  suggestions: application.suggestions ?? null,
  hasCv: application.hasCv ?? true,
  resume: withResumeDefaults(application.resume),
  coverLetter: withCoverLetterDefaults(application.coverLetter),
  versions: application.versions.map((version) => ({
    ...version,
    resume: withResumeDefaults(version.resume),
    coverLetter: withCoverLetterDefaults(version.coverLetter),
  })),
});

export const newCvDisplayOptions = { hideEmploymentType: true, hideEducationPeriod: true };

export const createBlankCv = (): CvSource => ({
  resume: {
    personal: {
      name: '',
      title: '',
      phone: '',
      email: '',
      residence: '',
      nationality: '',
      website: '',
      linkedin: '',
      github: '',
      photoUrl: '',
      currentRole: '',
      currentCompany: '',
    },
    layout: 'experience-first',
    experiences: [],
    abilities: [],
    education: [],
    projects: [],
    volunteering: [],
    languages: [],
    technicalProficiency: [],
    references: [],
    crossFunctional: { title: '', bullets: [] },
  },
  coverLetter: createCoverLetter(),
});

export const createApplication = (
  details: ApplicationDetails,
  source: CvSource | null,
  stage: string,
  now: Date,
  id: string,
): JobApplication => ({
  ...details,
  id,
  stage,
  stageHistory: [{ stage, changedAt: now.toISOString() }],
  ...attachCv(source ?? createBlankCv()),
  versions: [],
  hasCv: source !== null,
});

export const attachCv = (source: CvSource): Pick<JobApplication, 'resume' | 'coverLetter' | 'suggestions' | 'hasCv'> => ({
  resume: structuredClone(source.resume),
  coverLetter: structuredClone(source.coverLetter),
  suggestions: source.suggestions ?? null,
  hasCv: true,
});

export const updateApplicationField = (
  application: JobApplication,
  field: keyof ApplicationDetails,
  value: string,
): JobApplication => ({ ...application, [field]: value });

export const isWebUrl = (url: string): boolean => /^https?:\/\//i.test(url.trim());

export type DetailErrors = Partial<Record<'company' | 'role' | 'appliedOn' | 'postingUrl', string>>;

export const detailErrors = (details: ApplicationDetails): DetailErrors => ({
  ...(details.company.trim() ? {} : { company: 'Company is required' }),
  ...(details.role.trim() ? {} : { role: 'Role is required' }),
  ...(details.appliedOn ? {} : { appliedOn: 'Date applied is required' }),
  ...(!details.postingUrl.trim() || isWebUrl(details.postingUrl) ? {} : { postingUrl: 'Job posting URL must start with http:// or https://' }),
});

export const validateDetails = (details: ApplicationDetails): string[] => Object.values(detailErrors(details));

export const changeStage = (application: JobApplication, stage: string, now: Date): JobApplication =>
  application.stage === stage
    ? application
    : {
        ...application,
        stage,
        stageHistory: [...application.stageHistory, { stage, changedAt: now.toISOString() }],
      };

export const saveVersion = (application: JobApplication, note: string, now: Date, id: string): JobApplication => ({
  ...application,
  versions: [
    ...application.versions,
    {
      id,
      savedAt: now.toISOString(),
      note,
      resume: structuredClone(application.resume),
      coverLetter: structuredClone(application.coverLetter),
    },
  ],
});

export const restoreVersion = (application: JobApplication, versionId: string): JobApplication => {
  const version = application.versions.find((v) => v.id === versionId);
  if (!version) return application;
  return {
    ...application,
    resume: structuredClone(version.resume),
    coverLetter: structuredClone(version.coverLetter),
  };
};
