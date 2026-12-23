// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useMemo, useState } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Resume } from '../../../domain/resume/Resume';
import { aResume } from '../../../testing/resumeFixture';
import { createResumeActions, ResumeActions } from '../../hooks/useResume';
import EducationTab from './EducationTab';
import ExperienceTab from './ExperienceTab';
import IdentityTab from './IdentityTab';
import LeadershipTab from './LeadershipTab';
import VolunteeringTab from './VolunteeringTab';

type Tab = React.FC<{ resume: Resume; actions: ResumeActions }>;

const renderTab = (Tab: Tab, initial: Resume) => {
  const onChange = vi.fn<(resume: Resume) => void>();
  const Harness = () => {
    const [resume, setResume] = useState(initial);
    const actions = useMemo(
      () =>
        createResumeActions((change) =>
          setResume((current) => {
            const next = change(current);
            onChange(next);
            return next;
          }),
        ),
      [],
    );
    return <Tab resume={resume} actions={actions} />;
  };
  render(
    <MemoryRouter>
      <Harness />
    </MemoryRouter>,
  );
  return { onChange, latest: () => onChange.mock.lastCall![0] };
};

const RolesTab: Tab = (props) => <ExperienceTab {...props} mode="roles" />;

describe('editor tabs', () => {
  describe('ExperienceTab for the shared roles', () => {
    it('adds an earlier position at the same company and edits its role', async () => {
      // Given
      const user = userEvent.setup();
      const resume = aResume({ experiences: [{ ...aResume().experiences[0], earlierPositions: [] }] });
      const { latest } = renderTab(RolesTab, resume);
      const role = crypto.randomUUID();

      // When
      await user.click(screen.getByRole('button', { name: '+ Add Earlier Position' }));
      await user.type(screen.getByRole('textbox', { name: 'Earlier role 1' }), role);

      // Then
      expect(latest().experiences[0].earlierPositions).toEqual([{ role, period: '' }]);
    });

    it('moves an experience down with the keyboard-friendly move button', async () => {
      // Given
      const user = userEvent.setup();
      const resume = aResume();
      const { latest } = renderTab(RolesTab, resume);

      // When
      await user.click(screen.getByRole('button', { name: 'Move Experience 1 down' }));

      // Then
      expect(latest().experiences.map((e) => e.company)).toEqual([resume.experiences[1].company, resume.experiences[0].company, resume.experiences[2].company]);
    });

    it('cannot move the first experience up or the last one down', () => {
      // Given / When
      renderTab(RolesTab, aResume());

      // Then
      expect(screen.getByRole('button', { name: 'Move Experience 1 up' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Move Experience 3 down' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Drag to reorder Experience 1' })).toBeVisible();
    });


    it('removes an earlier position', async () => {
      // Given
      const user = userEvent.setup();
      const { latest } = renderTab(RolesTab, aResume());

      // When
      await user.click(screen.getByRole('button', { name: 'Remove earlier role 1' }));

      // Then
      expect(latest().experiences[1].earlierPositions).toEqual([]);
    });
  });

  describe('ExperienceTab in a CV', () => {
    it('moves a highlight up', async () => {
      // Given
      const user = userEvent.setup();
      const resume = aResume();
      const [first, second] = resume.experiences[0].bullets;
      const { latest } = renderTab(ExperienceTab, resume);

      // When
      await user.click(screen.getAllByRole('button', { name: 'Move Highlights 2 up' })[0]);

      // Then
      expect(latest().experiences[0].bullets).toEqual([second, first]);
    });

    it('shows the shared role details read-only and cannot add, remove or move roles', () => {
      // Given
      const resume = aResume();
      const [experience] = resume.experiences;

      // When
      renderTab(ExperienceTab, resume);

      // Then
      expect(screen.getByRole('heading', { name: experience.role })).toBeVisible();
      expect(screen.getByText(new RegExp(experience.company))).toBeVisible();
      expect(screen.queryByRole('textbox', { name: 'Role' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'Add Experience' })).toBeNull();
      expect(screen.queryByRole('button', { name: /Remove Experience/ })).toBeNull();
      expect(screen.getByRole('link', { name: 'Settings → Experience' })).toHaveAttribute('href', '/settings/experience');
    });

    it('switches the employment type off and on again', async () => {
      // Given
      const user = userEvent.setup();
      const { latest } = renderTab(ExperienceTab, aResume());
      const checkbox = screen.getByRole('checkbox', { name: 'Show employment type (full-time, part-time) in this CV' });
      expect(checkbox).toBeChecked();

      // When
      await user.click(checkbox);

      // Then
      expect(checkbox).not.toBeChecked();
      expect(latest().hideEmploymentType).toBe(true);

      // When
      await user.click(checkbox);

      // Then
      expect(latest().hideEmploymentType).toBe(false);
    });
  });

  describe('EducationTab', () => {
    it('switches the education dates off and on again', async () => {
      // Given
      const user = userEvent.setup();
      const { latest } = renderTab(EducationTab, aResume());
      const checkbox = screen.getByRole('checkbox', { name: 'Show education dates in this CV' });
      expect(checkbox).toBeChecked();

      // When
      await user.click(checkbox);

      // Then
      expect(checkbox).not.toBeChecked();
      expect(latest().hideEducationPeriod).toBe(true);

      // When
      await user.click(checkbox);

      // Then
      expect(latest().hideEducationPeriod).toBe(false);
    });
  });

  describe('VolunteeringTab', () => {
    it('adds a volunteering entry and fills in its role and highlight', async () => {
      // Given
      const user = userEvent.setup();
      const { latest } = renderTab(VolunteeringTab, aResume({ volunteering: [] }));
      const [role, highlight] = [crypto.randomUUID(), crypto.randomUUID()];

      // When
      await user.click(screen.getByRole('button', { name: /Add Volunteering/ }));
      await user.type(screen.getByRole('textbox', { name: 'Role' }), role);
      await user.type(screen.getByRole('textbox', { name: 'Highlights 1' }), highlight);

      // Then
      expect(latest().volunteering).toEqual([{ organization: '', location: '', role, period: '', bullets: [highlight] }]);
    });
  });

  describe('LeadershipTab', () => {
    it('edits the section title and adds and removes highlights', async () => {
      // Given
      const user = userEvent.setup();
      const resume = aResume({ crossFunctional: { title: '', bullets: [crypto.randomUUID()] } });
      const { latest } = renderTab(LeadershipTab, resume);
      const [title, highlight] = [crypto.randomUUID(), crypto.randomUUID()];

      // When
      await user.type(screen.getByRole('textbox', { name: 'Section title' }), title);
      await user.click(screen.getByRole('button', { name: '+ Add Highlight' }));
      await user.type(screen.getByRole('textbox', { name: 'Highlights 2' }), highlight);
      await user.click(screen.getByRole('button', { name: 'Remove Highlights 1' }));

      // Then
      expect(latest().crossFunctional).toEqual({ title, bullets: [highlight] });
    });
  });

  describe('IdentityTab', () => {
    const IdentityTabHarness: Tab = (props) => <IdentityTab {...props} targetCompany="" onTargetCompanyChange={vi.fn()} />;

    it('edits the current role and company and switches the section order', async () => {
      // Given
      const user = userEvent.setup();
      const resume = aResume();
      resume.personal = { ...resume.personal, currentRole: '', currentCompany: '' };
      const { latest } = renderTab(IdentityTabHarness, resume);
      const [role, company] = [crypto.randomUUID(), crypto.randomUUID()];

      // When
      await user.type(screen.getByRole('textbox', { name: 'Current role' }), role);
      await user.type(screen.getByRole('textbox', { name: 'Current company' }), company);
      await user.selectOptions(screen.getByRole('combobox', { name: 'Section order' }), 'education-first');

      // Then
      expect(latest().personal).toEqual(expect.objectContaining({ currentRole: role, currentCompany: company }));
      expect(latest().layout).toBe('education-first');
    });
  });
});
