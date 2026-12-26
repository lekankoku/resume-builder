// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AiClient } from '../application/ports/repositories';
import { createApplication, createBlankCv, JobApplication } from '../domain/application/JobApplication';
import { createCoverLetter } from '../domain/coverLetter/CoverLetter';
import { rolesFrom } from '../domain/resume/roles';
import { aResume } from '../testing/resumeFixture';
import ApplicationPage from './applications/ApplicationPage';
import { CvTab, TranslateBanner } from './DocumentWorkspace';
import { ApplicationActions } from './hooks/useApplications';
import { ToastProvider } from './shell/Toast';

const uuid = () => crypto.randomUUID();

const anApplication = (overrides: Partial<JobApplication> = {}): JobApplication => ({
  ...createApplication(
    { company: uuid(), role: uuid(), postingUrl: '', appliedOn: '2026-12-19', notes: '' },
    { resume: aResume(), coverLetter: { ...createCoverLetter(), body: uuid() } },
    'Applied',
    new Date(),
    uuid(),
  ),
  ...overrides,
});

const renderBanner = (application: JobApplication, translate: AiClient['translate'] = vi.fn(), path = 'cv') => {
  const latest = { current: application };
  const roles = rolesFrom(application.resume.experiences, uuid);
  const Harness = () => {
    const [current, setCurrent] = useState(application);
    latest.current = current;
    const actions = { update: (_: string, change: (a: JobApplication) => JobApplication) => setCurrent(change) } as unknown as ApplicationActions;
    return (
      <Routes>
        <Route
          path="applications/:id"
          element={
            <ApplicationPage
              applications={[current]}
              actions={actions}
              profile={createBlankCv().resume.personal}
              roles={roles}
              stages={['Applied']}
              ai={{ suggest: vi.fn(), translate, usage: vi.fn() }}
              jobBank=""
              onRememberAnswers={vi.fn()}
            />
          }
        >
          <Route path="cv" element={<TranslateBanner />} />
          <Route path="cv/:section" element={<CvTab />} />
        </Route>
      </Routes>
    );
  };
  render(
    <ToastProvider>
      <MemoryRouter initialEntries={[`/applications/${application.id}/${path}`]}>
        <Harness />
      </MemoryRouter>
    </ToastProvider>,
  );
  return latest;
};

describe('CV display options', () => {
  it('changes both display options from the Identity section', async () => {
    const user = userEvent.setup();
    const latest = renderBanner(anApplication(), undefined, 'cv/personal');
    const employmentCheckbox = screen.getByRole('checkbox', { name: /Show employment type/ });
    const educationCheckbox = screen.getByRole('checkbox', { name: /Show education dates/ });

    await user.click(employmentCheckbox);
    await user.click(educationCheckbox);

    expect(latest.current.resume).toMatchObject({ hideEmploymentType: true, hideEducationPeriod: true });

    await user.click(employmentCheckbox);
    await user.click(educationCheckbox);

    expect(latest.current.resume).toMatchObject({ hideEmploymentType: false, hideEducationPeriod: false });
  });
});

describe('TranslateBanner', () => {
  it('offers German on an English application, without the notice', () => {
    // Given / When
    renderBanner(anApplication());

    // Then
    expect(screen.getByRole('button', { name: 'Translate to Deutsch' })).toBeEnabled();
    expect(screen.queryByText(/but this application is set to/)).toBeNull();
  });

  it('offers nothing for an application without a CV', () => {
    // Given / When
    renderBanner(anApplication({ hasCv: false }));

    // Then
    expect(screen.queryByRole('button', { name: /Translate to/ })).toBeNull();
  });

  it('keeps the button on a German application whose CV is already German, without the notice', () => {
    // Given / When
    renderBanner(anApplication({ language: 'de', contentLanguage: 'de' }));

    // Then
    expect(screen.getByRole('button', { name: 'Translate to Deutsch' })).toBeEnabled();
    expect(screen.queryByText(/but this application is set to/)).toBeNull();
  });

  it('translates an English CV for a German application and keeps the original in Versions', async () => {
    // Given
    const user = userEvent.setup();
    const application = anApplication({ language: 'de' });
    const title = uuid();
    const translate = vi.fn<AiClient['translate']>(async ({ texts }) => ({
      texts: texts.map((text) => (text === application.resume.personal.title ? title : text)),
      usage: { inputTokens: 0, cachedInputTokens: 0, outputTokens: 0, costUsd: 0 },
    }));
    const latest = renderBanner(application, translate);
    expect(screen.getByText('The CV and cover letter are in English, but this application is set to Deutsch.')).toBeVisible();

    // When
    await user.click(screen.getByRole('button', { name: 'Translate to Deutsch' }));

    // Then
    expect(translate).toHaveBeenCalledWith(
      expect.objectContaining({ company: application.company, role: application.role, language: 'de', texts: expect.arrayContaining([application.resume.personal.title]) }),
    );
    expect(latest.current.resume.personal.title).toBe(title);
    expect(latest.current.contentLanguage).toBe('de');
    expect(latest.current.versions).toEqual([expect.objectContaining({ note: 'Before translating to Deutsch', resume: application.resume })]);
    expect(await screen.findByText('Translated to Deutsch. The original is saved in Versions.')).toBeVisible();
    expect(screen.queryByText(/but this application is set to/)).toBeNull();
  });

  it('shows the error and changes nothing when the translation fails', async () => {
    // Given
    const user = userEvent.setup();
    const application = anApplication({ language: 'de' });
    const message = uuid();
    const latest = renderBanner(application, vi.fn(async () => Promise.reject(new Error(message))));

    // When
    await user.click(screen.getByRole('button', { name: 'Translate to Deutsch' }));

    // Then
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(latest.current).toBe(application);
  });
});

describe('CvTab', () => {
  it('saves a job title for this application and goes back to the shared one when cleared', async () => {
    // Given
    const user = userEvent.setup();
    const application = anApplication();
    const sharedRole = application.resume.experiences[0].role;
    const latest = renderBanner(application, vi.fn(), 'cv/experiences');
    const customRole = uuid();
    const [titleField] = screen.getAllByRole('textbox', { name: 'Job title in this CV (optional)' });

    // When
    await user.type(titleField, customRole);

    // Then
    expect(latest.current.resume.experiences[0].role).toBe(customRole);

    // When
    await user.clear(titleField);

    // Then
    expect(latest.current.resume.experiences[0].role).toBe(sharedRole);
  });
});
