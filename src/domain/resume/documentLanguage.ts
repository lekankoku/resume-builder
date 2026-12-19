import { MONTHS, PRESENT } from './period';

export type DocumentLanguage = 'en' | 'de';

export const LANGUAGE_NAMES: Record<DocumentLanguage, string> = { en: 'English', de: 'Deutsch' };

export interface DocumentLabels {
  experience: string;
  projects: string;
  volunteering: string;
  education: string;
  abilities: string;
  leadership: string;
  techStack: string;
  languages: string;
  references: string;
  email: string;
  phone: string;
  location: string;
  nationality: string;
  linkedinProfile: string;
  coverLetter: string;
}

export const DOCUMENT_LABELS: Record<DocumentLanguage, DocumentLabels> = {
  en: {
    experience: 'Experience',
    projects: 'Key Projects',
    volunteering: 'Volunteering',
    education: 'Education',
    abilities: 'Job related abilities',
    leadership: 'Leadership',
    techStack: 'Tech Stack',
    languages: 'Languages',
    references: 'References',
    email: 'Email',
    phone: 'Phone',
    location: 'Location',
    nationality: 'Nationality',
    linkedinProfile: 'LinkedIn Profile',
    coverLetter: 'Cover Letter',
  },
  de: {
    experience: 'Berufserfahrung',
    projects: 'Projekte',
    volunteering: 'Ehrenamt',
    education: 'Ausbildung',
    abilities: 'Berufsbezogene Kompetenzen',
    leadership: 'Führung',
    techStack: 'Tech-Stack',
    languages: 'Sprachen',
    references: 'Referenzen',
    email: 'E-Mail',
    phone: 'Telefon',
    location: 'Wohnort',
    nationality: 'Staatsangehörigkeit',
    linkedinProfile: 'LinkedIn-Profil',
    coverLetter: 'Anschreiben',
  },
};

const GERMAN_MONTHS = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
];

const germanWord = (word: string): string => (word === PRESENT ? 'heute' : GERMAN_MONTHS[MONTHS.indexOf(word)]);

const PERIOD_WORDS = new RegExp(`\\b(${[...MONTHS, PRESENT].join('|')})\\b`, 'g');

export const localizePeriod = (period: string, language: DocumentLanguage): string =>
  language === 'de' ? period.replace(PERIOD_WORDS, germanWord) : period;

const GERMAN_VALUES: Record<string, string> = { 'Full-time': 'Vollzeit', 'Part-time': 'Teilzeit', Native: 'Muttersprache' };

export const localizeValue = (value: string, language: DocumentLanguage): string =>
  language === 'de' ? (GERMAN_VALUES[value] ?? value) : value;

const LETTER_DATE = new RegExp(`^(${MONTHS.join('|')}) (\\d{1,2}), (\\d{4})$`);

export const localizeLetterDate = (date: string, language: DocumentLanguage): string => {
  const match = LETTER_DATE.exec(date.trim());
  if (language === 'en' || !match) return date;
  return `${Number(match[2])}. ${germanWord(match[1])} ${match[3]}`;
};
