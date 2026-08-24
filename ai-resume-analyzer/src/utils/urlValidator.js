import { APPROVED_JOB_DOMAINS } from '../config';

/**
 * Validates if a job URL is a safe, non-fake, verified external URL from an approved domain.
 * Rejects empty, malformed, javascript:, data:, localhost, undefined, null, example.com, and fake URLs.
 * 
 * @param {string} url 
 * @returns {boolean}
 */
export function isValidJobUrl(url) {
  if (!url || typeof url !== 'string') return false;

  const trimmed = url.trim();

  // Reject unsafe schemes and placeholder strings
  if (
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:') ||
    trimmed.includes('localhost') ||
    trimmed.includes('example.com') ||
    trimmed.includes('fake') ||
    trimmed.includes('placeholder')
  ) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;

    const hostname = parsed.hostname.toLowerCase();
    const isApproved = APPROVED_JOB_DOMAINS.some(
      (domain) => hostname === domain || hostname.endsWith('.' + domain)
    );

    return isApproved;
  } catch (e) {
    return false;
  }
}

/**
 * Generates an official search URL for a job title and location on approved job platforms.
 * 
 * @param {string} source - Platform name (LinkedIn, Indeed, Glassdoor, Naukri, Wellfound, Internshala)
 * @param {string} title - Job title
 * @param {string} [location='India'] - Location query
 * @returns {string} Safe official search URL
 */
export function generateSourceSearchUrl(source = 'LinkedIn', title = 'Software Engineer', location = 'India') {
  const cleanTitle = (title || 'Jobs').trim();
  const cleanLoc = (location || 'India').trim();
  const encodedTitle = encodeURIComponent(cleanTitle);
  const encodedLoc = encodeURIComponent(cleanLoc);
  const slugTitle = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const slugLoc = cleanLoc.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  switch (source) {
    case 'LinkedIn':
      return `https://www.linkedin.com/jobs/search/?keywords=${encodedTitle}&location=${encodedLoc}`;

    case 'Indeed':
      return `https://in.indeed.com/jobs?q=${encodedTitle}&l=${encodedLoc}`;

    case 'Glassdoor':
      return `https://www.glassdoor.co.in/Job/jobs.htm?sc.keyword=${encodedTitle}`;

    case 'Naukri':
      return slugLoc
        ? `https://www.naukri.com/${slugTitle}-jobs-in-${slugLoc}`
        : `https://www.naukri.com/${slugTitle}-jobs`;

    case 'Wellfound':
      return `https://wellfound.com/jobs?q=${encodedTitle}`;

    case 'Internshala':
      return `https://internshala.com/jobs/${slugTitle}-jobs/`;

    default:
      return `https://www.linkedin.com/jobs/search/?keywords=${encodedTitle}&location=${encodedLoc}`;
  }
}
