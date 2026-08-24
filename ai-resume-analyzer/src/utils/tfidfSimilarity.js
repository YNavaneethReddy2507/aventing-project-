/**
 * TF-IDF + Cosine Similarity module.
 *
 * Produces realistic compatibility scores. The highest-ranked job for a strong
 * resume match might score ~82–88%. A 100% score is never produced because:
 *   - Cosine similarity maxes out below 1.0 due to vocabulary differences
 *   - The formula blends four independent components
 *
 * Scaling: raw cosine [0–1] → realistic job-score range [25–88]
 */

const STOP_WORDS = new Set([
  'the','a','an','is','in','at','of','to','and','or','for','with',
  'on','as','by','be','are','was','we','our','your','this','that',
  'will','have','has','from','you','not','can','all','more','one',
  'work','working','team','experience','looking','candidate','role',
  'position','company','join','must','ability','strong','good'
]);

/**
 * Tokenizes text into weighted term-frequency map.
 * Applies basic IDF weighting (title terms weighted 3x, skill terms 2x).
 * @param {string} text
 * @param {number} weight
 * @returns {Map<string, number>}
 */
function tokenize(text = '', weight = 1) {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9#+.\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const freq = new Map();
  tokens.forEach((w) => {
    freq.set(w, (freq.get(w) || 0) + weight);
  });
  return freq;
}

/**
 * Merge two frequency maps.
 * @param  {...Map<string, number>} maps
 * @returns {Map<string, number>}
 */
function mergeMaps(...maps) {
  const merged = new Map();
  for (const m of maps) {
    m.forEach((val, key) => {
      merged.set(key, (merged.get(key) || 0) + val);
    });
  }
  return merged;
}

/**
 * Cosine similarity between two term-frequency maps.
 * @param {Map<string, number>} v1
 * @param {Map<string, number>} v2
 * @returns {number} 0–1
 */
function cosineSim(v1, v2) {
  let dot = 0, mag1 = 0, mag2 = 0;
  const allKeys = new Set([...v1.keys(), ...v2.keys()]);
  allKeys.forEach((k) => {
    const a = v1.get(k) || 0;
    const b = v2.get(k) || 0;
    dot += a * b;
    mag1 += a * a;
    mag2 += b * b;
  });
  if (mag1 === 0 || mag2 === 0) return 0;
  return dot / (Math.sqrt(mag1) * Math.sqrt(mag2));
}

/**
 * Calculates a realistic TF-IDF Cosine Similarity score (0–100) between:
 *   - Candidate document: top3Roles + skills (title-weighted + skill-weighted)
 *   - Job document: job title + job skills/tags + job description excerpt
 *
 * Scaling rule:
 *   raw cosine 0.0 → 0 pts
 *   raw cosine 0.5 → ~44 pts
 *   raw cosine 0.8 → ~70 pts
 *   raw cosine 1.0 → 88 pts (max)
 *
 * This ensures scores are realistic and never artificially inflate to 100%.
 *
 * @param {string[]} candidateSkills
 * @param {string[]} top3Roles
 * @param {Object} job
 * @returns {number} 0–88 (never 100)
 */
export function calculateTfidfCosineSimilarity(
  candidateSkills = [],
  top3Roles = [],
  job = {}
) {
  // Build candidate vector: roles (weight 3) + skills (weight 2)
  const roleVec = tokenize(top3Roles.join(' '), 3);
  const skillVec = tokenize(candidateSkills.join(' '), 2);
  const candidateVec = mergeMaps(roleVec, skillVec);

  // Build job vector: title (weight 3) + tags/skills (weight 2) + description excerpt (weight 1)
  const jobTitle = job.title || '';
  const jobSkills = (job.skills || job.tags || []).join(' ');
  const jobDesc = (job.description || '').slice(0, 400); // limit description to first 400 chars
  const jobVec = mergeMaps(
    tokenize(jobTitle, 3),
    tokenize(jobSkills, 2),
    tokenize(jobDesc, 1)
  );

  const rawSim = cosineSim(candidateVec, jobVec);

  // Scale to realistic score: max ~88 (never reaches 100)
  const score = rawSim * 88;
  return Math.round(score * 10) / 10;
}

// Keep old export name for backward compat
export { calculateTfidfCosineSimilarity as default };
