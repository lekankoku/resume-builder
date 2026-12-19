import { DOCUMENT_LABELS, DocumentLanguage } from './documentLanguage';
import { PersonalInfo } from './Resume';

const companySuffix = (targetCompany: string) => (targetCompany ? ` (${targetCompany})` : '');

export const resumeDocumentTitle = ({ name, title }: PersonalInfo, targetCompany: string): string =>
  `${name} (${title})${companySuffix(targetCompany)}`;

export const coverLetterDocumentTitle = ({ name }: PersonalInfo, targetCompany: string, language: DocumentLanguage = 'en'): string =>
  `${name} - ${DOCUMENT_LABELS[language].coverLetter}${companySuffix(targetCompany)}`;
