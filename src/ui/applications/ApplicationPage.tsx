import React, { useEffect, useState } from 'react';
import { ChevronLeft, Eye, GitCompare, History, Plus, Printer, RotateCcw, Save, Trash2 } from 'lucide-react';
import { Link, Navigate, NavLink, Outlet, useMatch, useNavigate, useOutletContext, useParams } from 'react-router';
import { AiClient } from '../../application/ports/repositories';
import { createBlankCv, CvSource, detailErrors, isWebUrl, JobApplication, newCvDisplayOptions } from '../../domain/application/JobApplication';
import { RememberedAnswer } from '../../domain/candidate/CandidateFacts';
import { compareCv } from '../../domain/resume/cvDiff';
import { resumeDocumentTitle } from '../../domain/resume/documentTitle';
import { Profile, Role } from '../../domain/resume/Resume';
import { applyProfile } from '../../domain/resume/resumeOperations';
import { ApplicationActions } from '../hooks/useApplications';
import PageHeader from '../shell/PageHeader';
import { useToast } from '../shell/Toast';
import { buttonClass, DetailFields, inputClass, labelClass, primaryButtonClass, StageSelect } from './ApplicationsView';
import { formatDateTime } from '../format';

export interface ApplicationContext {
  application: JobApplication;
  actions: ApplicationActions;
  profile: Profile;
  roles: Role[];
  stages: string[];
  ai: AiClient;
  jobBank: string;
  onRememberAnswers: (answers: RememberedAnswer[]) => void;
}

export const useApplicationContext = () => useOutletContext<ApplicationContext>();

const TABS = [
  { to: 'overview', label: 'Overview' },
  { to: 'cv', label: 'CV' },
  { to: 'cover-letter', label: 'Cover letter' },
  { to: 'versions', label: 'Versions' },
];


const ApplicationPage: React.FC<Omit<ApplicationContext, 'application'> & { applications: JobApplication[] }> = ({
  applications,
  actions,
  profile,
  roles,
  stages,
  ai,
  jobBank,
  onRememberAnswers,
}) => {
  const { id } = useParams();
  const application = applications.find((a) => a.id === id);
  const tab = useMatch('/applications/:id/:tab/*')?.params.tab;

  useEffect(() => {
    if (application) document.title = resumeDocumentTitle(applyProfile(application.resume, profile).personal, application.company);
  }, [application?.resume.personal.title, application?.company, profile.name]);

  if (!application) return <Navigate to="/applications" replace />;

  return (
    <div className="max-w-[1600px]">
      <PageHeader
        breadcrumbs={[{ label: 'Applications', to: '/applications' }]}
        title={application.company || 'Untitled company'}
        subtitle={
          <span className="flex items-center gap-3">
            {application.role}
            <StageSelect application={application} stages={stages} onChangeStage={actions.changeStage} />
            {isWebUrl(application.postingUrl) && (
              <a href={application.postingUrl.trim()} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                Job posting
              </a>
            )}
          </span>
        }
        actions={
          application.hasCv && (
            <>
              <Link to={`/applications/${application.id}/preview/resume`} className={buttonClass}>
                Print CV <Printer size={14} />
              </Link>
              <Link to={`/applications/${application.id}/preview/cover-letter`} className={buttonClass}>
                Print cover letter <Printer size={14} />
              </Link>
            </>
          )
        }
      />

      <nav aria-label="Application" className="flex flex-wrap gap-1 border-b border-slate-200 mb-6">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `px-4 py-2 -mb-px text-sm border-b-2 transition-all ${
                isActive ? 'border-accent text-accent font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      {!application.hasCv && tab !== 'overview' ? (
        <AddCvPanel
          sources={applications.filter((a) => a.hasCv && a.id !== application.id)}
          onAdd={(source) => actions.attachCv(application.id, source)}
        />
      ) : (
        <Outlet context={{ application, actions, profile, roles, stages, ai, jobBank, onRememberAnswers } satisfies ApplicationContext} />
      )}
    </div>
  );
};

const AddCvPanel: React.FC<{ sources: JobApplication[]; onAdd: (source: CvSource) => void }> = ({ sources, onAdd }) => {
  const [sourceId, setSourceId] = useState('');
  const source = sources.find((a) => a.id === sourceId);

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-w-2xl">
      <div>
        <h2 className="text-base font-semibold text-slate-900">No CV for this application yet</h2>
        <p className="text-sm text-slate-500">Add one to tailor, print and keep versions of it here.</p>
      </div>
      <div className="space-y-1">
        <label htmlFor="cv-source" className={labelClass}>Start from</label>
        <select id="cv-source" className={inputClass} value={sourceId} onChange={(e) => setSourceId(e.target.value)}>
          <option value="">A new, empty CV</option>
          {sources.map((a) => (
            <option key={a.id} value={a.id}>
              Copy of {[a.company, a.role].filter(Boolean).join(' — ')}
            </option>
          ))}
        </select>
      </div>
      <button
        onClick={() => {
          const cv = source ?? createBlankCv();
          onAdd({ resume: { ...cv.resume, ...newCvDisplayOptions }, coverLetter: cv.coverLetter });
        }}
        className={primaryButtonClass}
      >
        Add CV <Plus size={14} />
      </button>
    </section>
  );
};

export const OverviewTab: React.FC = () => {
  const { application, actions } = useApplicationContext();
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
      <section className="bg-white rounded-2xl border border-slate-200 p-6">
        <DetailFields
          details={application}
          errors={detailErrors(application)}
          onChange={(field, value) => actions.updateField(application.id, field, value)}
        />
      </section>

      <aside className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 h-fit">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <History size={14} /> Stage history
        </h2>
        <ol className="space-y-1 text-xs text-slate-600">
          {[...application.stageHistory].reverse().map((change) => (
            <li key={change.changedAt + change.stage}>
              {formatDateTime(change.changedAt)} — <span className="font-semibold">{change.stage}</span>
            </li>
          ))}
        </ol>
        <button
          onClick={() => {
            navigate('/applications');
            actions.remove(application.id);
          }}
          className={`${buttonClass} mt-3 text-red-700 hover:bg-red-50`}
        >
          Delete application <Trash2 size={14} />
        </button>
      </aside>
    </div>
  );
};

export const VersionsTab: React.FC = () => {
  const { application, actions } = useApplicationContext();
  const notify = useToast();
  const [versionNote, setVersionNote] = useState('');

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
      <div className="flex gap-3">
        <input
          aria-label="Version note"
          className={inputClass}
          value={versionNote}
          onChange={(e) => setVersionNote(e.target.value)}
          placeholder="What changed? e.g. tailored summary for platform role"
        />
        <button
          onClick={() => {
            actions.saveVersion(application.id, versionNote.trim());
            setVersionNote('');
          }}
          className={`${primaryButtonClass} whitespace-nowrap`}
        >
          Save version <Save size={14} />
        </button>
      </div>
      <ol className="space-y-2">
        {[...application.versions].reverse().map((version) => (
          <li key={version.id} className="flex justify-between items-center rounded-lg px-4 py-3 border border-slate-200">
            <div>
              <p className="text-xs text-slate-500">{formatDateTime(version.savedAt)}</p>
              <p className="text-sm text-slate-900">{version.note || 'No note'}</p>
            </div>
            <div className="flex gap-2">
              <Link to={`/applications/${application.id}/versions/${version.id}/compare`} className={buttonClass}>
                Compare <GitCompare size={14} />
              </Link>
              <Link to={`/applications/${application.id}/versions/${version.id}/preview/resume`} className={buttonClass}>
                Preview <Eye size={14} />
              </Link>
              <button
                onClick={() => {
                  const { resume, coverLetter } = application;
                  actions.restoreVersion(application.id, version.id);
                  notify('Version restored', () => actions.update(application.id, (a) => ({ ...a, resume, coverLetter })));
                }}
                className={buttonClass}
              >
                Restore <RotateCcw size={14} />
              </button>
            </div>
          </li>
        ))}
        {application.versions.length === 0 && <li className="text-sm text-slate-500">No versions saved yet.</li>}
      </ol>
    </section>
  );
};

export const CompareTab: React.FC = () => {
  const { application } = useApplicationContext();
  const { versionId } = useParams();
  const version = application.versions.find((v) => v.id === versionId);
  if (!version) return <Navigate to="../versions" relative="path" replace />;

  const sections = compareCv(version, application);
  const changed = sections.filter((section) => section.changed);
  const unchanged = sections.filter((section) => !section.changed);

  return (
    <section className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <Link to={`/applications/${application.id}/versions`} className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900">
            <ChevronLeft size={16} /> Versions
          </Link>
          <h2 className="text-base font-semibold text-slate-900 mt-2">
            Changes since “{version.note || 'No note'}” · {formatDateTime(version.savedAt)}
          </h2>
          <p className="text-sm text-slate-500">
            <span className="text-red-700">Red</span> lines are only in the saved version, <span className="text-emerald-700">green</span>{' '}
            lines are only in the current CV.
          </p>
        </div>
      </div>

      {changed.length === 0 && (
        <p className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-600">The current CV matches this version.</p>
      )}

      {changed.map((section) => (
        <article key={section.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <h3 className="px-5 py-3 text-sm font-semibold text-slate-900 border-b border-slate-100">{section.label}</h3>
          <ul className="text-sm font-mono">
            {section.lines.map((line, index) => (
              <li
                key={index}
                className={`px-5 py-1 whitespace-pre-wrap ${
                  line.type === 'added'
                    ? 'bg-emerald-50 text-emerald-800'
                    : line.type === 'removed'
                      ? 'bg-red-50 text-red-800 line-through decoration-red-300'
                      : 'text-slate-500'
                }`}
              >
                <span aria-hidden="true" className="inline-block w-4">{line.type === 'added' ? '+' : line.type === 'removed' ? '−' : ''}</span>
                <span className="sr-only">{line.type === 'added' ? 'Added: ' : line.type === 'removed' ? 'Removed: ' : ''}</span>
                {line.text || ' '}
              </li>
            ))}
          </ul>
        </article>
      ))}

      {unchanged.length > 0 && changed.length > 0 && (
        <p className="text-sm text-slate-500">No changes in {unchanged.map((section) => section.label).join(', ')}.</p>
      )}
    </section>
  );
};

export default ApplicationPage;
