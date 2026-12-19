// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createCoverLetter } from '../../domain/coverLetter/CoverLetter';
import { aResume } from '../../testing/resumeFixture';
import CoverLetterDocument from './CoverLetterDocument';

describe('CoverLetterDocument', () => {
  it('shows the date the German way for a German application', () => {
    // Given
    const coverLetter = createCoverLetter(new Date(2026, 11, 19));

    // When
    render(<CoverLetterDocument resume={aResume()} coverLetter={coverLetter} targetCompany="" language="de" />);

    // Then
    expect(screen.getByText('19. Dezember 2026')).toBeVisible();
  });

  it('shows the date as saved for an English application', () => {
    // Given
    const coverLetter = createCoverLetter(new Date(2026, 11, 19));

    // When
    render(<CoverLetterDocument resume={aResume()} coverLetter={coverLetter} targetCompany="" />);

    // Then
    expect(screen.getByText('December 19, 2026')).toBeVisible();
  });
});
