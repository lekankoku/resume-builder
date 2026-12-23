import { Link } from 'react-router';
import { Resume } from '../../../domain/resume/Resume';
import { ResumeActions } from '../../hooks/useResume';
import BulletList from '../components/BulletList';
import PeriodField from '../components/PeriodField';
import SortableSection from '../components/SortableSection';
import TextField from '../components/TextField';

interface Props {
  resume: Resume;
  actions: ResumeActions;
  mode?: 'cv' | 'roles';
}

const ExperienceTab = ({ resume, actions, mode = 'cv' }: Props) =>
  mode === 'roles' ? (
    <SortableSection
      section="experiences"
      title="Experience History"
      addLabel="Add Experience"
      itemLabel="Experience"
      items={resume.experiences}
      onAdd={() => actions.addItem('experiences')}
      onRemove={(idx) => actions.removeItem('experiences', idx)}
      onMove={(from, to) => actions.moveItem('experiences', from, to)}
      renderItem={(exp, idx) => (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField label="Role" value={exp.role} onChange={(v) => actions.updateItemField('experiences', idx, 'role', v)} />
            <TextField label="Company" value={exp.company} onChange={(v) => actions.updateItemField('experiences', idx, 'company', v)} />
            <TextField label="Location" value={exp.location} onChange={(v) => actions.updateItemField('experiences', idx, 'location', v)} />
            <label className="space-y-1 text-sm font-medium text-slate-700">
              Employment Type
              <select
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-accent/30 focus:border-accent outline-none"
                value={exp.employmentType ?? ''}
                onChange={(e) => actions.updateItemField('experiences', idx, 'employmentType', e.target.value)}
              >
                <option value="">Not specified</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
              </select>
            </label>
            <PeriodField
              value={exp.period}
              currentLabel="I currently work here"
              onChange={(v) => actions.updateItemField('experiences', idx, 'period', v)}
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-700">Earlier positions at this company</span>
              <button onClick={() => actions.addEarlierPosition(idx)} className="text-sm font-medium text-accent hover:underline">
                + Add Earlier Position
              </button>
            </div>
            {exp.earlierPositions.map((position, pIdx) => (
              <div key={pIdx} className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg">
                <TextField
                  label={`Earlier role ${pIdx + 1}`}
                  value={position.role}
                  onChange={(v) => actions.updateEarlierPosition(idx, pIdx, 'role', v)}
                />
                <PeriodField
                  value={position.period}
                  currentLabel="I am still in this role"
                  onChange={(v) => actions.updateEarlierPosition(idx, pIdx, 'period', v)}
                />
                <button
                  onClick={() => actions.removeEarlierPosition(idx, pIdx)}
                  className="text-sm font-medium text-red-600 hover:underline justify-self-start"
                >
                  Remove earlier role {pIdx + 1}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    />
  ) : (
    <div className="space-y-6">
      <div className="border-b pb-4 space-y-1">
        <h2 className="text-xl font-display text-slate-900">Experience History</h2>
        <p className="text-sm text-slate-500">
          Roles are shared by every CV: edit them in{' '}
          <Link to="/settings/experience" className="text-accent underline">
            Settings → Experience
          </Link>
          . The highlights and the optional job title belong to this CV.
        </p>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={!resume.hideEmploymentType}
          onChange={(e) => actions.updateDisplayOption('hideEmploymentType', !e.target.checked)}
        />
        Show employment type (full-time, part-time) in this CV
      </label>
      {resume.experiences.map((exp, idx) => (
        <section key={exp.roleId ?? idx} aria-label={exp.role} className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{exp.role}</h3>
            <p className="text-sm text-slate-600">{[exp.company, exp.location, exp.employmentType, exp.period].filter(Boolean).join(' · ')}</p>
            {exp.earlierPositions.map((position, pIdx) => (
              <p key={pIdx} className="text-sm text-slate-500">
                {[position.role, position.period].filter(Boolean).join(' · ')}
              </p>
            ))}
          </div>
          <TextField
            label="Job title in this CV (optional)"
            value={exp.customRole ?? ''}
            onChange={(v) => actions.updateItemField('experiences', idx, 'customRole', v)}
          />
          <BulletList
            label="Highlights"
            addLabel="Add Bullet"
            bullets={exp.bullets}
            multiline
            onAdd={() => actions.addBullet('experiences', idx)}
            onChange={(bIdx, v) => actions.updateBullet('experiences', idx, bIdx, v)}
            onRemove={(bIdx) => actions.removeBullet('experiences', idx, bIdx)}
            onMove={(from, to) => actions.moveBullet('experiences', idx, from, to)}
          />
        </section>
      ))}
    </div>
  );

export default ExperienceTab;
