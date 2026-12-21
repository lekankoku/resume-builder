// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createCoverLetter } from '../../domain/coverLetter/CoverLetter';
import { aResume } from '../../testing/resumeFixture';
import CoverLetterDocument from './CoverLetterDocument';

describe('CoverLetterDocument', () => {
  it('shows the subject without a date line', () => {
    // Given
    const subject = crypto.randomUUID();
    const coverLetter = { ...createCoverLetter(), subject };

    // When
    render(<CoverLetterDocument resume={aResume()} coverLetter={coverLetter} targetCompany="" />);

    // Then
    expect(screen.getByText(subject)).toBeVisible();
    expect(screen.queryByText(/\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}\b/)).toBeNull();
  });
});
