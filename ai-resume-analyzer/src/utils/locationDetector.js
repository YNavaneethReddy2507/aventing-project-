/**
 * Candidate Location Detection — India-Focused
 *
 * Extracts the candidate's Indian city/state from their resume text.
 * If location is non-Indian or not detected, returns isIndian: false
 * so the UI can prompt the user to select an Indian city.
 *
 * Location compatibility scoring:
 *   Exact city match  → 100
 *   Same state        → 75
 *   Remote job        → 80  (accessible from anywhere in India)
 *   Other India city  → 50
 *   Non-India job     → 0   (hard-filtered out)
 */

export const INDIAN_CITIES = [
  { city: 'Hyderabad',        state: 'Telangana',          aliases: ['hyderabad','secunderabad','hitec city','gachibowli','madhapur','kondapur','hitech city','cyberabad'] },
  { city: 'Bangalore',        state: 'Karnataka',          aliases: ['bangalore','bengaluru','electronic city','whitefield','koramangala','indiranagar','marathahalli','hsr layout','jp nagar','btm layout','yelahanka','hebbal','kr puram'] },
  { city: 'Chennai',          state: 'Tamil Nadu',         aliases: ['chennai','madras','omr','guindy','anna nagar','velachery','tambaram','adyar','t nagar','perambur','ambattur'] },
  { city: 'Pune',             state: 'Maharashtra',        aliases: ['pune','hinjawadi','kharadi','wakad','baner','viman nagar','hadapsar','magarpatta','shivaji nagar','deccan'] },
  { city: 'Mumbai',           state: 'Maharashtra',        aliases: ['mumbai','navi mumbai','thane','andheri','powai','bandra','malad','goregaon','vikhroli','borivali','kurla','bkc','lower parel'] },
  { city: 'Delhi NCR',        state: 'Delhi',              aliases: ['delhi','new delhi','noida','gurugram','gurgaon','faridabad','greater noida','ncr','dwarka','rohini','saket','connaught place','cp'] },
  { city: 'Kolkata',          state: 'West Bengal',        aliases: ['kolkata','calcutta','salt lake','new town','sector v','rajarhat','howrah','belgharia'] },
  { city: 'Ahmedabad',        state: 'Gujarat',            aliases: ['ahmedabad','gandhinagar','sg highway','prahlad nagar','navrangpura','bodakdev'] },
  { city: 'Jaipur',           state: 'Rajasthan',          aliases: ['jaipur','malviya nagar','vaishali nagar','mansarovar','c-scheme'] },
  { city: 'Kochi',            state: 'Kerala',             aliases: ['kochi','cochin','ernakulam','kakkanad','infopark','technopark','vytilla'] },
  { city: 'Coimbatore',       state: 'Tamil Nadu',         aliases: ['coimbatore','kovai','peelamedu','saibaba colony','rs puram'] },
  { city: 'Indore',           state: 'Madhya Pradesh',     aliases: ['indore','vijay nagar','super corridor','palasia'] },
  { city: 'Nagpur',           state: 'Maharashtra',        aliases: ['nagpur','dharampeth','sitabuldi','civil lines'] },
  { city: 'Bhubaneswar',      state: 'Odisha',             aliases: ['bhubaneswar','bbsr','infocity','patia','chandrasekharpur'] },
  { city: 'Visakhapatnam',    state: 'Andhra Pradesh',     aliases: ['visakhapatnam','vizag','bheemunipatnam','mvp colony'] },
  { city: 'Mysore',           state: 'Karnataka',          aliases: ['mysore','mysuru'] },
  { city: 'Thiruvananthapuram',state: 'Kerala',            aliases: ['thiruvananthapuram','trivandrum','technopark','kazhakkoottam'] },
  { city: 'Chandigarh',       state: 'Punjab',             aliases: ['chandigarh','mohali','panchkula','zirakpur'] },
  { city: 'Lucknow',          state: 'Uttar Pradesh',      aliases: ['lucknow','hazratganj','gomti nagar','vipin khand'] },
  { city: 'Surat',            state: 'Gujarat',            aliases: ['surat','adajan','vesu','althan'] },
  { city: 'Vadodara',         state: 'Gujarat',            aliases: ['vadodara','baroda','alkapuri','race course'] },
  { city: 'Mangalore',        state: 'Karnataka',          aliases: ['mangalore','mangaluru','kulur'] },
  { city: 'Nashik',           state: 'Maharashtra',        aliases: ['nashik','satpur','ambad'] },
  { city: 'Patna',            state: 'Bihar',              aliases: ['patna','bailey road','boring road'] },
  { city: 'Ranchi',           state: 'Jharkhand',          aliases: ['ranchi','dhurwa','kanke road'] },
  { city: 'Raipur',           state: 'Chhattisgarh',       aliases: ['raipur','telibandha'] },
  { city: 'Bhopal',           state: 'Madhya Pradesh',     aliases: ['bhopal','mp nagar','arera colony'] },
  { city: 'Guwahati',         state: 'Assam',              aliases: ['guwahati','dispur','ghy'] },
  { city: 'Dehradun',         state: 'Uttarakhand',        aliases: ['dehradun','rajpur road','mussoorie road'] },
];

export const INDIAN_STATE_KEYWORDS = [
  'telangana','karnataka','tamil nadu','maharashtra','gujarat','rajasthan','kerala',
  'west bengal','delhi','andhra pradesh','uttar pradesh','madhya pradesh','odisha',
  'bihar','jharkhand','chhattisgarh','assam','uttarakhand','punjab','haryana',
  'himachal pradesh','goa','sikkim','meghalaya','manipur','nagaland','tripura',
  'arunachal pradesh','mizoram','jammu and kashma','ladakh'
];

/**
 * Attempts to detect candidate's Indian location from resume text.
 * Returns null city if nothing reliable is found — caller shows city picker.
 *
 * @param {string} resumeText
 * @returns {{
 *   city: string|null,
 *   state: string|null,
 *   country: 'India'|null,
 *   fullLocation: string|null,
 *   isDetected: boolean,
 *   isIndian: boolean
 * }}
 */
export function detectCandidateLocation(resumeText = '') {
  if (!resumeText) return _noLocation();

  const clean = resumeText.toLowerCase();

  // 1. Match known Indian cities (longest alias first for accuracy)
  const allAliasEntries = INDIAN_CITIES
    .flatMap((loc) => loc.aliases.map((alias) => ({ alias, loc })))
    .sort((a, b) => b.alias.length - a.alias.length);

  for (const { alias, loc } of allAliasEntries) {
    if (clean.includes(alias)) {
      return {
        city: loc.city,
        state: loc.state,
        country: 'India',
        fullLocation: `${loc.city}, ${loc.state}`,
        isDetected: true,
        isIndian: true,
      };
    }
  }

  // 2. Match Indian state names
  const stateHit = INDIAN_STATE_KEYWORDS.find((s) => clean.includes(s));
  if (stateHit) {
    const matchedCity = INDIAN_CITIES.find((c) => c.state.toLowerCase() === stateHit);
    return {
      city: matchedCity?.city || null,
      state: stateHit.charAt(0).toUpperCase() + stateHit.slice(1),
      country: 'India',
      fullLocation: matchedCity?.city ? `${matchedCity.city}, India` : `${stateHit}, India`,
      isDetected: true,
      isIndian: true,
    };
  }

  // 3. Explicit "India" mention but no city
  if (clean.includes('india') || clean.includes(', in ') || clean.match(/\b(pin|pincode|zip)\b.*\d{6}/)) {
    return {
      city: null,
      state: null,
      country: 'India',
      fullLocation: 'India (city not detected)',
      isDetected: true,
      isIndian: true,
    };
  }

  return _noLocation();
}

function _noLocation() {
  return { city: null, state: null, country: null, fullLocation: null, isDetected: false, isIndian: false };
}

/**
 * Location Compatibility Score for a job vs candidate Indian city.
 * Non-India jobs are scored 0 (and will be hard-filtered out).
 *
 * @param {string|null} candidateCity   — e.g. "Hyderabad"
 * @param {string|null} candidateState  — e.g. "Telangana"
 * @param {Object}      job
 * @returns {{ score: number, locationNote: string, isIndiaJob: boolean }}
 */
export function evaluateLocationCompatibility(candidateCity = null, job = {}) {
  const jobLoc  = (job.location || '').toLowerCase();
  const jobMode = (job.work_mode || '').toLowerCase();
  const jobCity = (job.city || '').toLowerCase();

  // Remote jobs are India-compatible (candidate works from Indian city)
  const isRemote = jobMode === 'remote' || jobLoc.includes('remote') || jobCity === 'remote';
  if (isRemote) {
    return {
      score: 80,
      locationNote: 'Remote — can work from anywhere in India',
      isIndiaJob: true,
    };
  }

  // Hard-check: is this a non-Indian job?
  const isIndiaJob = _isIndianJob(job);
  if (!isIndiaJob) {
    return { score: 0, locationNote: 'Non-Indian location — excluded', isIndiaJob: false };
  }

  // Candidate city not detected
  if (!candidateCity) {
    return { score: 50, locationNote: `India (city not specified in resume)`, isIndiaJob: true };
  }

  const normCandidate = candidateCity.toLowerCase();

  // Exact city match
  if (jobLoc.includes(normCandidate) || jobCity.includes(normCandidate)) {
    return {
      score: 100,
      locationNote: `Exact city match: ${candidateCity}`,
      isIndiaJob: true,
    };
  }

  // Same state match
  const candidateEntry = INDIAN_CITIES.find((c) => c.city.toLowerCase() === normCandidate);
  const jobEntry       = INDIAN_CITIES.find((c) => jobLoc.includes(c.city.toLowerCase()) || jobCity.includes(c.city.toLowerCase()));
  if (candidateEntry && jobEntry && candidateEntry.state === jobEntry.state) {
    return {
      score: 75,
      locationNote: `Same state (${candidateEntry.state}): ${jobEntry.city}`,
      isIndiaJob: true,
    };
  }

  // Different Indian city
  return {
    score: 50,
    locationNote: `Different Indian city: ${job.location}`,
    isIndiaJob: true,
  };
}

/** Returns true if a job location string refers to an Indian city/state */
function _isIndianJob(job) {
  const loc = `${job.location || ''} ${job.city || ''} ${job.country || ''}`.toLowerCase();

  // Explicit India indicators
  if (loc.includes('india') || loc.includes('remote')) return true;

  // Known Indian cities
  for (const cityEntry of INDIAN_CITIES) {
    if (cityEntry.aliases.some((alias) => loc.includes(alias))) return true;
  }

  // State names
  if (INDIAN_STATE_KEYWORDS.some((s) => loc.includes(s))) return true;

  // If there's no location info at all — treat as unknown, allow through (filtered later by score)
  if (!job.location && !job.city && !job.country) return true;

  return false;
}

/** Returns the list of all supported Indian city names for the city picker UI */
export function getIndianCityList() {
  return INDIAN_CITIES.map((c) => ({ city: c.city, state: c.state, label: `${c.city}, ${c.state}` }));
}
