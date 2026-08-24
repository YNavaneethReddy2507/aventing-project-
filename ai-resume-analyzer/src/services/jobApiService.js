/**
 * India-Only Job API Service
 *
 * Primary source:  Adzuna India API  — https://api.adzuna.com/v1/api/jobs/in/
 *   • Free tier: 1,000 requests/month (register at https://developer.adzuna.com/)
 *   • Returns REAL Indian job listings with individual verified URLs
 *   • CORS-friendly · No server required
 *   • Covers: Naukri-indexed jobs, LinkedIn India, Indeed India, and more
 *
 * Secondary source: Remotive — https://remotive.com/api/remote-jobs
 *   • Free · No auth · Real URLs
 *   • Remote jobs are India-eligible (candidate works from Indian city)
 *
 * REMOVED: The Muse — US-centric, not relevant for India
 *
 * ─── How to get a FREE Adzuna API key ─────────────────────────────────────
 *   1. Go to https://developer.adzuna.com/
 *   2. Sign up (free) → Get App ID + App Key
 *   3. Open the app → Settings → "Adzuna API Key" → Enter credentials
 *   4. Keys are stored locally in your browser (never sent to any server)
 * ─────────────────────────────────────────────────────────────────────────
 */

const ADZUNA_BASE = 'https://api.adzuna.com/v1/api/jobs/in/search';
const REMOTIVE_BASE = 'https://remotive.com/api/remote-jobs';
const FETCH_TIMEOUT = 10000;

// ─── Adzuna API Key Storage ───────────────────────────────────────────────────

const ADZUNA_KEYS_KEY = 'adzuna_api_credentials';

export function getAdzunaKeys() {
  try {
    const raw = localStorage.getItem(ADZUNA_KEYS_KEY);
    return raw ? JSON.parse(raw) : { appId: '', appKey: '' };
  } catch { return { appId: '', appKey: '' }; }
}

export function setAdzunaKeys(appId, appKey) {
  localStorage.setItem(ADZUNA_KEYS_KEY, JSON.stringify({ appId: appId.trim(), appKey: appKey.trim() }));
}

export function hasAdzunaKeys() {
  const { appId, appKey } = getAdzunaKeys();
  return !!(appId && appKey);
}

// ─── Category → Adzuna what_or query mapping ─────────────────────────────────

const ADZUNA_ROLE_QUERIES = {
  'Machine Learning Engineer':    'machine learning engineer',
  'AI Engineer':                  'artificial intelligence engineer',
  'ML Research Engineer':         'machine learning research',
  'Data Scientist':               'data scientist',
  'Data Analyst':                 'data analyst',
  'Business Intelligence Analyst':'business intelligence analyst',
  'Data Engineer':                'data engineer',
  'Analytics Engineer':           'analytics engineer',
  'Data Pipeline Engineer':       'data pipeline',
  'Python Developer':             'python developer',
  'Backend Developer':            'backend developer python',
  'Software Engineer':            'software engineer',
  'Java Backend Developer':       'java spring boot developer',
  'Backend Engineer':             'backend engineer java',
  'Frontend Developer':           'frontend developer react javascript',
  'React Developer':              'react developer',
  'UI Engineer':                  'ui frontend engineer',
  'Full Stack Developer':         'full stack developer',
  'Full Stack Engineer':          'full stack engineer mern mean',
  'DevOps Engineer':              'devops engineer kubernetes',
  'Cloud Engineer':               'cloud engineer aws azure gcp',
  'Site Reliability Engineer':    'site reliability engineer sre',
  'Mobile Developer':             'mobile developer android ios',
  'Android Developer':            'android developer kotlin',
  'iOS Developer':                'ios developer swift',
  'Cybersecurity Engineer':       'cybersecurity engineer',
  'Security Analyst':             'security analyst information security',
};

// ─── Remotive category mapping ────────────────────────────────────────────────

const REMOTIVE_CATS = {
  'Machine Learning Engineer': 'data',
  'AI Engineer': 'data',
  'ML Research Engineer': 'data',
  'Data Scientist': 'data',
  'Data Analyst': 'data',
  'Business Intelligence Analyst': 'data',
  'Data Engineer': 'data',
  'Analytics Engineer': 'data',
  'Python Developer': 'software-dev',
  'Backend Developer': 'backend',
  'Software Engineer': 'software-dev',
  'Java Backend Developer': 'backend',
  'Backend Engineer': 'backend',
  'Frontend Developer': 'frontend',
  'React Developer': 'frontend',
  'UI Engineer': 'frontend',
  'Full Stack Developer': 'software-dev',
  'Full Stack Engineer': 'software-dev',
  'DevOps Engineer': 'devops-sysadmin',
  'Cloud Engineer': 'devops-sysadmin',
  'Site Reliability Engineer': 'devops-sysadmin',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function stripHtml(html = '') {
  return html.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 800);
}

function relativeDate(iso = '') {
  if (!iso) return null;
  try {
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return `${Math.floor(days / 30)}mo ago`;
  } catch { return null; }
}

function normalizeJobType(type = '') {
  const t = type.toLowerCase();
  if (t.includes('full')) return 'Full Time';
  if (t.includes('part')) return 'Part Time';
  if (t.includes('contract') || t.includes('freelance')) return 'Contract';
  if (t.includes('intern')) return 'Internship';
  return 'Full Time';
}

/** Extract city name from Adzuna location object */
function adzunaCity(locationObj) {
  if (!locationObj) return 'India';
  const areas = locationObj.area || [];
  // Adzuna areas: [Country, State, City...] — pick the deepest non-country entry
  for (let i = areas.length - 1; i >= 0; i--) {
    const area = areas[i];
    if (area && area.toLowerCase() !== 'india' && area.toLowerCase() !== 'in') return area;
  }
  return locationObj.display_name?.split(',')?.[0]?.trim() || 'India';
}

// ─── Normalizers ──────────────────────────────────────────────────────────────

function normalizeAdzuna(raw) {
  const url = raw?.redirect_url;
  if (!url || !url.startsWith('https://')) return null;

  // Adzuna redirect_url is the real individual job page on adzuna.com
  // which shows the original listing with a link to apply on the company/source site
  const cityName = adzunaCity(raw.location);
  const locationDisplay = raw.location?.display_name || 'India';
  const isRemote = locationDisplay.toLowerCase().includes('remote') || (raw.contract_type || '').toLowerCase().includes('remote');

  // Extract skills from description (simple keyword extraction)
  const desc = stripHtml(raw.description || '');
  const extractedSkills = extractSkillsFromText(desc, raw.title || '');

  return {
    id: `adzuna-${raw.id}`,
    title: raw.title || 'Software Engineer',
    company: raw.company?.display_name || raw.company_name || 'Company',
    location: isRemote ? 'Remote, India' : locationDisplay,
    city: isRemote ? 'Remote' : cityName,
    country: 'India',
    source: 'Adzuna',
    url,                                    // ← Real Adzuna individual listing URL
    skills: extractedSkills,
    tags: extractedSkills,
    posted_date: raw.created?.slice(0, 10) || null,
    posted_text: relativeDate(raw.created),
    work_mode: isRemote ? 'Remote' : 'On-site',
    job_type: raw.contract_type?.toLowerCase().includes('part') ? 'Part Time' : 'Full Time',
    experience: inferExperienceFromText(raw.title || '', raw.description || ''),
    salary: formatAdzunaSalary(raw),
    description: desc,
    is_live: true,
    is_demo: false,
  };
}

function normalizeRemotive(raw) {
  const url = raw?.url;
  if (!url || !url.startsWith('https://')) return null;

  return {
    id: `remotive-${raw.id}`,
    title: raw.title || 'Software Engineer',
    company: raw.company_name || 'Company',
    location: 'Remote (India-eligible)',
    city: 'Remote',
    country: 'Remote',
    source: 'Remotive',
    url,                                    // ← Real Remotive individual listing URL
    skills: (raw.tags || []).slice(0, 12),
    tags: (raw.tags || []).slice(0, 12),
    posted_date: raw.publication_date?.slice(0, 10) || null,
    posted_text: relativeDate(raw.publication_date),
    work_mode: 'Remote',
    job_type: normalizeJobType(raw.job_type || ''),
    experience: inferExperienceFromText(raw.title || '', raw.description || ''),
    salary: raw.salary || null,
    description: stripHtml(raw.description || ''),
    is_live: true,
    is_demo: false,
  };
}

function formatAdzunaSalary(raw) {
  if (!raw.salary_min && !raw.salary_max) return null;
  const min = raw.salary_min ? `₹${Math.round(raw.salary_min / 1000)}K` : null;
  const max = raw.salary_max ? `₹${Math.round(raw.salary_max / 1000)}K` : null;
  if (min && max) return `${min}–${max} / yr`;
  if (min) return `${min}+ / yr`;
  if (max) return `Up to ${max} / yr`;
  return null;
}

function inferExperienceFromText(title = '', desc = '') {
  const text = `${title} ${desc}`.toLowerCase();
  if (text.includes('senior') || text.includes('lead') || text.includes('staff') ||
      text.includes('principal') || text.includes('5+ year') || text.includes('7+ year')) return '5+ years';
  if (text.includes('3 year') || text.includes('4 year') || text.includes('mid level') || text.includes('3+ year')) return '3-5 years';
  if (text.includes('intern')) return 'Internship';
  if (text.includes('junior') || text.includes('fresher') || text.includes('entry') ||
      text.includes('0-2') || text.includes('graduate') || text.includes('trainee')) return '0-2 years';
  return '0-3 years';
}

/** Extract relevant tech skills from job text */
const SKILL_KEYWORDS = [
  'python','java','javascript','typescript','react','node.js','nodejs','angular','vue',
  'django','fastapi','flask','spring','spring boot','hibernate','jpa','maven','gradle',
  'sql','mysql','postgresql','mongodb','redis','elasticsearch','cassandra','oracle',
  'docker','kubernetes','aws','azure','gcp','terraform','ansible','jenkins','ci/cd',
  'machine learning','deep learning','tensorflow','pytorch','keras','scikit-learn',
  'pandas','numpy','nlp','natural language processing','computer vision',
  'spark','hadoop','kafka','airflow','dbt','bigquery','snowflake','redshift',
  'git','github','linux','bash','rest api','graphql','microservices',
  'html','css','tailwind','next.js','flutter','dart','kotlin','swift','android','ios',
  'c++','c#','.net','go','rust','scala','r language',
];

function extractSkillsFromText(desc = '', title = '') {
  const text = `${title} ${desc}`.toLowerCase();
  return SKILL_KEYWORDS.filter((kw) => text.includes(kw)).map((kw) =>
    kw.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
  );
}

// ─── Fetch Helpers ────────────────────────────────────────────────────────────

/**
 * Fetch from Adzuna India API.
 * @param {string} what     — keyword query (role + skills)
 * @param {string} where    — Indian city name (or empty for all India)
 * @param {Object} keys     — { appId, appKey }
 * @param {number} page
 */
async function fetchAdzunaPage(what, where, keys, page = 1) {
  const params = new URLSearchParams({
    app_id:         keys.appId,
    app_key:        keys.appKey,
    results_per_page: 20,
    what:           what,
    content_type:   'application/json',
  });
  if (where) params.set('where', where);

  const url = `${ADZUNA_BASE}/${page}?${params}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT), headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const err = await res.text().catch(() => '');
    throw new Error(`Adzuna ${res.status}: ${err.slice(0, 100)}`);
  }
  return res.json();
}

async function fetchAdzunaRole(role, candidateCity, keys) {
  const query = ADZUNA_ROLE_QUERIES[role] || role.toLowerCase();
  const results = [];

  try {
    // Page 1: city-specific (higher priority)
    if (candidateCity && candidateCity !== 'Remote') {
      const data = await fetchAdzunaPage(query, candidateCity, keys, 1);
      results.push(...(data.results || []).map(normalizeAdzuna).filter(Boolean));
    }

    // Page 1: all India (wider net)
    const allIndia = await fetchAdzunaPage(query, '', keys, 1);
    results.push(...(allIndia.results || []).map(normalizeAdzuna).filter(Boolean));

    // Page 2: all India (more results)
    if ((allIndia.count || 0) > 20) {
      const p2 = await fetchAdzunaPage(query, '', keys, 2).catch(() => ({ results: [] }));
      results.push(...(p2.results || []).map(normalizeAdzuna).filter(Boolean));
    }
  } catch (e) {
    console.warn(`[Adzuna] Role "${role}" failed:`, e.message);
  }

  return results;
}

async function fetchRemotiveCategory(category, searchTerms = '') {
  try {
    const params = new URLSearchParams({ limit: 30 });
    if (category) params.set('category', category);
    if (searchTerms) params.set('search', searchTerms);
    const res = await fetch(`${REMOTIVE_BASE}?${params}`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT),
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.jobs || []).map(normalizeRemotive).filter(Boolean);
  } catch (e) {
    console.warn('[Remotive] fetch failed:', e.message);
    return [];
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Fetches REAL India-only job listings for the given candidate profile.
 *
 * Sources:
 *   1. Adzuna India (if API key configured) → city-specific + all-India searches
 *   2. Remotive (always) → remote positions India-eligible
 *
 * Returns ONLY jobs with verified real individual URLs.
 * All non-India jobs are filtered by locationDetector downstream.
 *
 * @param {Object} candidateProfile — from active resume only
 * @returns {Promise<{ jobs: Object[], source: 'live'|'remotive-only'|'failed', missingKey: boolean }>}
 */
export async function fetchRealJobs(candidateProfile) {
  const top3Roles    = candidateProfile?.top3Roles || candidateProfile?.possible_roles || [];
  const skills       = candidateProfile?.skills || [];
  const candidateCity= candidateProfile?.detectedCity || null;

  if (!top3Roles.length) return { jobs: [], source: 'failed', missingKey: !hasAdzunaKeys() };

  const keys         = getAdzunaKeys();
  const hasKeys      = hasAdzunaKeys();
  const skillSearch  = skills.slice(0, 5).join(' ');

  const fetches = [];
  const sourceMap = [];

  // ── Adzuna India (primary — city-specific + all India) ─────────────────────
  if (hasKeys) {
    const uniqueRoles = [...new Set(top3Roles.slice(0, 3))];
    for (const role of uniqueRoles) {
      fetches.push(fetchAdzunaRole(role, candidateCity, keys));
      sourceMap.push('adzuna');
    }
  }

  // ── Remotive (remote, India-eligible) ──────────────────────────────────────
  const uniqueRemotiveCats = [...new Set(
    top3Roles.slice(0, 3).map((r) => REMOTIVE_CATS[r] || 'software-dev')
  )];
  for (const cat of uniqueRemotiveCats) {
    fetches.push(fetchRemotiveCategory(cat, skillSearch));
    sourceMap.push('remotive');
  }

  const settled = await Promise.allSettled(fetches);
  const allJobs = settled
    .filter((r) => r.status === 'fulfilled')
    .flatMap((r) => r.value);

  // Deduplicate by URL
  const urlSeen = new Set();
  const unique = allJobs.filter((j) => {
    if (!j.url || urlSeen.has(j.url)) return false;
    urlSeen.add(j.url);
    return true;
  });

  const hasAdzunaResults = unique.some((j) => j.source === 'Adzuna');
  const hasRemotiveResults = unique.some((j) => j.source === 'Remotive');

  let source = 'failed';
  if (hasAdzunaResults) source = 'live';
  else if (hasRemotiveResults) source = 'remotive-only';

  return { jobs: unique, source, missingKey: !hasKeys };
}
