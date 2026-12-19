import React from 'react';
import { CoverLetter } from '../../domain/coverLetter/CoverLetter';
import { DocumentLanguage } from '../../domain/resume/documentLanguage';
import { coverLetterDocumentTitle } from '../../domain/resume/documentTitle';
import { Resume } from '../../domain/resume/Resume';
import CoverLetterPdf from '../pdf/CoverLetterPdf';
import PdfFrame from '../pdf/PdfFrame';

interface Props {
  resume: Resume;
  coverLetter: CoverLetter;
  targetCompany: string;
  language: DocumentLanguage;
  onBackToEditor: () => void;
  onShowResume: () => void;
}

const CoverLetterPreview: React.FC<Props> = ({ resume, coverLetter, targetCompany, language, onBackToEditor, onShowResume }) => (
  <PdfFrame
    document={<CoverLetterPdf resume={resume} coverLetter={coverLetter} targetCompany={targetCompany} language={language} />}
    fileName={coverLetterDocumentTitle(resume.personal, targetCompany, language)}
    active="cover-letter"
    onBack={onBackToEditor}
    onShowResume={onShowResume}
    onShowCoverLetter={() => {}}
  />
);

export default CoverLetterPreview;
