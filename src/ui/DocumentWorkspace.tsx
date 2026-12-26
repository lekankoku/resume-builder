import React, { useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { translatableTexts, translateApplication, translationOffer } from '../domain/application/translation';
import { CoverLetter, updateCoverLetterField } from '../domain/coverLetter/CoverLetter';
import { LANGUAGE_NAMES } from '../domain/resume/documentLanguage';
import { Resume } from '../domain/resume/Resume';
import { applyProfile } from '../domain/resume/resumeOperations';
import { applyRoles } from '../domain/resume/roles';
import { useApplicationContext } from './applications/ApplicationPage';
import { buttonClass, primaryButtonClass } from './applications/ApplicationsView';
import { PreviewWithSuggestions, SuggestionScope } from './applications/SuggestionsPanel';
import EditorView, { CV_EDITOR_SECTIONS, CvDisplayOptions, EditorSection } from './editor/EditorView';
import { createResumeActions, withRemovalUndo } from './hooks/useResume';
import { useCvFit } from './hooks/useCvFit';
import { useJsonSource } from './hooks/useJsonSource';
import CoverLetterDocument from './preview/CoverLetterDocument';
import LivePreview from './preview/LivePreview';
import PageCount from './preview/PageCount';
import PreviewPane from './preview/PreviewPane';
import ResumeDocument from './preview/ResumeDocument';
import { useToast } from './shell/Toast';

const SidePanel: React.FC<{ scope: SuggestionScope; preview: React.ReactNode; pageCount?: number | null }> = ({ scope, preview, pageCount }) => {
  const { application, actions, roles, ai, jobBank, onRememberAnswers } = useApplicationContext();
  return (
    <PreviewWithSuggestions
      scope={scope}
      preview={preview}
      job={application}
      state={{ resume: applyRoles(application.resume, roles), coverLetter: application.coverLetter, suggestions: application.suggestions ?? null }}
      ai={ai}
      jobBank={jobBank}
      jobDescriptionAt={{ label: 'Overview', to: `/applications/${application.id}/overview` }}
      pageCount={pageCount}
      onUpdate={(change) =>
        actions.update(application.id, (a) => ({
          ...a,
          ...change({ resume: applyRoles(a.resume, roles), coverLetter: a.coverLetter, suggestions: a.suggestions ?? null }),
        }))
      }
      onRememberAnswers={onRememberAnswers}
    />
  );
};

export const TranslateBanner: React.FC = () => {
  const { application, actions, ai, profile, roles } = useApplicationContext();
  const notify = useToast();
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const offer = translationOffer(application);
  if (!offer) return null;
  const { language, needed } = offer;
  const name = LANGUAGE_NAMES[language];

  const translate = async () => {
    setTranslating(true);
    setError(null);
    const source = { resume: applyRoles(application.resume, roles), coverLetter: application.coverLetter };
    try {
      const { texts } = await ai.translate({ company: application.company, role: application.role, texts: translatableTexts(source, profile), language });
      actions.update(application.id, (a) => translateApplication(a, source, profile, texts, language, new Date(), crypto.randomUUID()));
      notify(`Translated to ${name}. The original is saved in Versions.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setTranslating(false);
    }
  };

  return (
    <section
      aria-label="Translation"
      className={`space-y-2 rounded-2xl border p-4 text-sm text-slate-800 ${needed ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-white'}`}
    >
      {needed && (
        <p>
          The CV and cover letter are in {LANGUAGE_NAMES[application.contentLanguage ?? 'en']}, but this application is set to {name}.
        </p>
      )}
      <button onClick={translate} disabled={translating} className={`${needed ? primaryButtonClass : buttonClass} disabled:opacity-40`}>
        {translating ? 'Translating…' : `Translate to ${name}`}
      </button>
      {error && <p role="alert" className="text-red-600 text-xs bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}
    </section>
  );
};

const useApplicationDocuments = () => {
  const { application, actions, profile, roles } = useApplicationContext();
  const notify = useToast();
  const { id } = application;
  const setResume = (resume: Resume) => actions.update(id, (a) => ({ ...a, resume }));

  const resumeActions = useMemo(
    () => createResumeActions((change) => actions.update(id, (a) => ({ ...a, resume: applyRoles(change(applyRoles(a.resume, roles)), roles) }))),
    [id, roles],
  );

  return {
    application,
    resume: applyRoles(applyProfile(application.resume, profile), roles),
    resumeActions: withRemovalUndo(resumeActions, application.resume, setResume, notify),
    setResume,
    onCoverLetterFieldChange: (field: keyof CoverLetter, value: string) =>
      actions.update(id, (a) => ({ ...a, coverLetter: updateCoverLetterField(a.coverLetter, field, value) })),
    onTargetCompanyChange: (company: string) => actions.updateField(id, 'company', company),
  };
};

export const CvTab: React.FC = () => {
  const { section } = useParams();
  const { application, resume, resumeActions, setResume, onCoverLetterFieldChange, onTargetCompanyChange } =
    useApplicationDocuments();
  const { jsonInput, setJsonInput, jsonError, applyJson } = useJsonSource(application.resume, setResume);
  const { fit } = useCvFit(resume, application.company, application.language ?? 'en');

  if (!CV_EDITOR_SECTIONS.some((s) => s.id === section)) return <Navigate to="../personal" relative="path" replace />;

  return (
    <div className="space-y-4">
      <CvDisplayOptions resume={resume} actions={resumeActions} />
      <TranslateBanner />
      <EditorView
        resume={resume}
        actions={resumeActions}
        coverLetter={application.coverLetter}
        onCoverLetterFieldChange={onCoverLetterFieldChange}
        targetCompany={application.company}
        onTargetCompanyChange={onTargetCompanyChange}
        jsonInput={jsonInput}
        jsonError={jsonError}
        onJsonChange={setJsonInput}
        onApplyJson={applyJson}
        activeSection={section!}
        preview={
          <SidePanel
            scope="cv"
            pageCount={fit?.pages}
            preview={
              <LivePreview title="CV preview" printViewHref={`/applications/${application.id}/preview/resume`} status={<PageCount fit={fit} />}>
                <ResumeDocument resume={resume} language={application.language} />
              </LivePreview>
            }
          />
        }
      />
    </div>
  );
};

export const CoverLetterTab: React.FC = () => {
  const { application, resume, resumeActions, onCoverLetterFieldChange, onTargetCompanyChange } = useApplicationDocuments();

  return (
    <div className="space-y-4">
      <TranslateBanner />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 min-w-0">
          <EditorSection
            section="coverLetter"
            resume={resume}
            actions={resumeActions}
            coverLetter={application.coverLetter}
            onCoverLetterFieldChange={onCoverLetterFieldChange}
            targetCompany={application.company}
            onTargetCompanyChange={onTargetCompanyChange}
          />
        </section>
        <PreviewPane>
          <SidePanel
            scope="coverLetter"
            preview={
              <LivePreview title="Cover letter preview" printViewHref={`/applications/${application.id}/preview/cover-letter`}>
                <CoverLetterDocument resume={resume} coverLetter={application.coverLetter} targetCompany={application.company} />
              </LivePreview>
            }
          />
        </PreviewPane>
      </div>
    </div>
  );
};
