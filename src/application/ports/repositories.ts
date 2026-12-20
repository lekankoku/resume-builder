import { ApplicationDraft } from '../../domain/application/ApplicationDraft';
import { CandidateFacts } from '../../domain/candidate/CandidateFacts';
import { GenerationUsage, UsageReport } from '../../domain/application/cvGeneration';
import { SuggestionsResponse } from '../../domain/application/suggestions';
import { CoverLetter } from '../../domain/coverLetter/CoverLetter';
import { JobApplication } from '../../domain/application/JobApplication';
import { JobLead } from '../../domain/application/JobLead';
import { DocumentLanguage } from '../../domain/resume/documentLanguage';
import { Profile, Resume, Role } from '../../domain/resume/Resume';

export interface ResumeRepository {
  load(): Resume;
  save(resume: Resume): void;
}

export interface ApplicationRepository {
  load(): JobApplication[];
  save(applications: JobApplication[]): void;
}

export interface StageRepository {
  load(): string[];
  save(stages: string[]): void;
}

export interface DraftRepository {
  load(): ApplicationDraft[];
  save(drafts: ApplicationDraft[]): void;
}

export interface LeadRepository {
  load(): JobLead[];
  save(leads: JobLead[]): void;
}

export interface ProfileRepository {
  load(): Profile;
  save(profile: Profile): void;
}

export interface ExperienceRepository {
  load(): Role[];
  save(roles: Role[]): void;
}

export interface JobBankRepository {
  load(): string;
  save(jobBank: string): void;
}

export interface CandidateFactsRepository {
  load(): CandidateFacts;
  save(facts: CandidateFacts): void;
}

export interface CvGuideRepository {
  load(): StoredDocument | null;
  save(guide: StoredDocument): void;
}

export interface Repositories {
  applications: ApplicationRepository;
  stages: StageRepository;
  drafts: DraftRepository;
  leads: LeadRepository;
  profile: ProfileRepository;
  experience: ExperienceRepository;
  jobBank: JobBankRepository;
  facts: CandidateFactsRepository;
  cvGuide: CvGuideRepository;
}

export interface RemoteState {
  applications?: JobApplication[];
  drafts?: ApplicationDraft[];
  leads?: JobLead[];
  stages?: string[];
  profile?: Profile;
  experience?: Role[];
  jobBank?: string;
  facts?: CandidateFacts;
  cvGuide?: StoredDocument;
}

export type StateKey = keyof RemoteState;

export interface StateClient {
  load(): Promise<RemoteState>;
  save<K extends StateKey>(key: K, value: RemoteState[K], options?: { keepalive?: boolean }): Promise<void>;
}

export interface StoredDocument {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
}

export interface DocumentClient {
  list(): Promise<StoredDocument[]>;
  upload(file: File): Promise<StoredDocument>;
  rename(id: string, name: string): Promise<StoredDocument>;
  remove(id: string): Promise<void>;
  urlOf(id: string): string;
}

export interface SuggestRequest {
  company: string;
  role: string;
  jobDescription: string;
  resume: Resume;
  coverLetter: CoverLetter;
  // How long the CV prints, so suggestions can bring it within the page budget.
  length?: { pages: number | null; budget: number };
  language: DocumentLanguage;
}

export interface TranslateRequest {
  company: string;
  role: string;
  texts: string[];
  language: DocumentLanguage;
}

export interface TranslateResponse {
  texts: string[];
  usage: GenerationUsage;
}

export interface AiClient {
  suggest(request: SuggestRequest): Promise<SuggestionsResponse>;
  translate(request: TranslateRequest): Promise<TranslateResponse>;
  usage(): Promise<UsageReport>;
}

export type SaveStatus = 'saved' | 'saving' | 'error';

export interface SaveStatusSource {
  get(): SaveStatus;
  subscribe(listener: () => void): () => void;
}
