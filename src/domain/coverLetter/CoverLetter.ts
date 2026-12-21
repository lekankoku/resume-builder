export interface CoverLetter {
  subject: string;
  recipientName: string;
  recipientTitle: string;
  companyAddress: string;
  body: string;
}

export type StoredCoverLetter = Omit<CoverLetter, 'subject'> & { subject?: string; date?: string };

export const createCoverLetter = (): CoverLetter => ({
  subject: '',
  recipientName: '',
  recipientTitle: '',
  companyAddress: '',
  body: '',
});

export const updateCoverLetterField = (letter: CoverLetter, field: keyof CoverLetter, value: string): CoverLetter => ({
  ...letter,
  [field]: value,
});

export const withCoverLetterDefaults = ({ date, ...letter }: StoredCoverLetter): CoverLetter => ({ subject: '', ...letter });
