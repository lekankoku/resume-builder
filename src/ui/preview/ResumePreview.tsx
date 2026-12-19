import React from 'react';
import { DocumentLanguage } from '../../domain/resume/documentLanguage';
import { resumeDocumentTitle } from '../../domain/resume/documentTitle';
import { Resume } from '../../domain/resume/Resume';
import { useCvFit } from '../hooks/useCvFit';
import PdfFrame from '../pdf/PdfFrame';
import ResumePdf from '../pdf/ResumePdf';
import PageCount from './PageCount';

interface Props {
  resume: Resume;
  targetCompany: string;
  language: DocumentLanguage;
  onBackToEditor: () => void;
  onShowCoverLetter: () => void;
}

const ResumePreview: React.FC<Props> = ({ resume, targetCompany, language, onBackToEditor, onShowCoverLetter }) => {
  const { fit, settled } = useCvFit(resume, targetCompany, language, 0);
  return (
    <PdfFrame
      document={settled ? <ResumePdf resume={resume} targetCompany={targetCompany} language={language} density={fit?.density ?? 1} /> : null}
      status={<PageCount fit={fit} />}
      fileName={resumeDocumentTitle(resume.personal, targetCompany)}
      active="resume"
      onBack={onBackToEditor}
      onShowResume={() => {}}
      onShowCoverLetter={onShowCoverLetter}
    />
  );
};

export default ResumePreview;
