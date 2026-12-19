import { createElement } from 'react';
import { pdf } from '@react-pdf/renderer';
import { CvFit, fitToBudget } from '../../domain/resume/cvLength';
import { DocumentLanguage } from '../../domain/resume/documentLanguage';
import { Resume } from '../../domain/resume/Resume';
import './browserFonts';
import { pageCountOf } from './pageCount';
import ResumePdf from './ResumePdf';

export const measureResume = (resume: Resume, targetCompany: string, language: DocumentLanguage): Promise<CvFit> =>
  fitToBudget(async (density) => {
    const blob = await pdf(createElement(ResumePdf, { resume, targetCompany, language, density })).toBlob();
    return pageCountOf(new Uint8Array(await blob.arrayBuffer()));
  });
