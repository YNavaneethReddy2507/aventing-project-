/**
 * Deduplicates job listings appearing across multiple platforms (e.g. LinkedIn + Indeed).
 * Groups duplicate listings by normalized (company + title + location) into single job cards with source list.
 * 
 * @param {Object[]} jobs 
 * @returns {Object[]} Deduplicated job list
 */
export function removeDuplicateJobs(jobs = []) {
  if (!jobs || jobs.length === 0) return [];

  const groupedMap = new Map();

  jobs.forEach((job) => {
    const normCompany = (job.company || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const normTitle = (job.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const normLoc = (job.location || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    const groupKey = `${normCompany}_${normTitle}_${normLoc}`;

    if (groupedMap.has(groupKey)) {
      const existing = groupedMap.get(groupKey);
      // Combine source badges
      if (!existing.sources) {
        existing.sources = [existing.source];
      }
      if (!existing.sources.includes(job.source)) {
        existing.sources.push(job.source);
      }
      // Preserve verified URL if available
      if (!existing.verified_url && job.verified_url) {
        existing.verified_url = job.verified_url;
      }
    } else {
      groupedMap.set(groupKey, {
        ...job,
        sources: [job.source]
      });
    }
  });

  return Array.from(groupedMap.values());
}
