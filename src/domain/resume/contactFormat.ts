export const cleanUrl = (url: string): string => {
  if (!url) return '';
  return url.replace(/\[.*?\]\((.*?)\)/g, '$1').trim();
};

export const cleanPhone = (phone: string): string => {
  if (!phone) return '';
  return phone.replace(/[^\d+]/g, '');
};

export const displayUrl = (url: string): string => {
  if (!url) return '';
  return cleanUrl(url).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
};

export const campaignSlug = (company: string): string =>
  company
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const referenceDestination = (name: string): string => `ref-${campaignSlug(name.trim().split(/\s+/)[0])}`;

export const goUrl = (directUrl: string, website: string, destination: string, company: string): string => {
  const direct = cleanUrl(directUrl);
  const site = cleanUrl(website).replace(/\/+$/, '');
  if (!direct || !site) return direct;
  const campaign = campaignSlug(company);
  return `${site}/go/${destination}${campaign ? `?c=${campaign}` : ''}`;
};
