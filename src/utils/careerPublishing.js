/**
 * Detects obvious keyboard-smash / placeholder test strings (e.g. "dvdsmv,dv jmfdkv,dxcvjakmlf")
 * while preserving genuine role descriptions, skill tags, and multilingual inputs.
 */
function isLikelyGibberishTestCopy(text) {
  const clean = String(text || '').trim();
  if (!clean) return false;
  const tokens = clean.split(/\s+/).filter(Boolean);
  // Look for comma-joined consonant-heavy tokens without normal word structure
  const gibberishTokens = tokens.filter((tok) => {
    const lettersOnly = tok.replace(/[^a-zA-Z]/g, '');
    if (lettersOnly.length < 7) return false;
    const vowelMatches = lettersOnly.match(/[aeiouyAEIOUY]/g);
    const vowelRatio = vowelMatches ? vowelMatches.length / lettersOnly.length : 0;
    return vowelRatio < 0.16 && tok.includes(',');
  });
  return gibberishTokens.length >= 2 || (tokens.length <= 4 && gibberishTokens.length >= 1 && clean.includes(','));
}

/**
 * Validates whether a job record is a legitimate public vacancy,
 * filtering out draft/inactive jobs, expired positions, and internal QA/test verification records.
 */
export function isLegitimatePublishedJob(job) {
  if (!job || typeof job !== 'object') return false;
  if (!job.isActive) return false;

  // Check application deadline if specified
  if (job.applicationDeadline) {
    const deadline = new Date(job.applicationDeadline);
    if (!isNaN(deadline.getTime()) && deadline < new Date()) {
      return false;
    }
  }

  // Inspect title, description, skills, and slug for test/verification markers
  const title = String(job.title || '').toLowerCase();
  const desc = String(job.description || '').toLowerCase();
  const slug = String(job.slug || '').toLowerCase();
  const skillsJoined = Array.isArray(job.skills) ? job.skills.join(' ') : String(job.skills || '');

  const isTestRecord =
    desc.includes('remove after testing') ||
    desc.includes('temporary production verification') ||
    desc.includes('temporary verification') ||
    desc.includes('test posting') ||
    desc.includes('verification job') ||
    title.includes('qa test developer intern') ||
    title.includes('[test]') ||
    slug.includes('test-developer-intern') ||
    slug.includes('temporary-test') ||
    isLikelyGibberishTestCopy(job.description) ||
    isLikelyGibberishTestCopy(skillsJoined);

  return !isTestRecord;
}
