/**
 * Pan-India Phonetic Matching and Patronymic Honorific Engine
 * Cleans regional Indian honorifics across North, South, East, and West India.
 */

// Comprehensive Pan-India Honorific Suffixes & Titles
export const PAN_INDIA_HONORIFICS = [
  // Hindi / Urdu / Punjabi
  'ji', 'jee', 'bhai', 'bhaiya', 'bhaya', 'uncle', 'anckal', 'aunty', 'aunti',
  'seth', 'sethji', 'sahab', 'saheb', 'sir', 'madam', 'babu', 'didi', 'bhabhi', 'veer', 'bhaji',
  // Tamil
  'avargale', 'avarga', 'anna', 'thambi', 'ayya', 'akka', 'mama', 'mami', 'saar',
  // Telugu
  'garu', 'gaaru', 'babai', 'annayya',
  // Kannada
  'avare', 'avru', 'appa',
  // Marathi
  'tai', 'bhau', 'kaka', 'rao', 'saheb', 'sheth',
  // Bengali
  'da', 'dada', 'kaku', 'mashima', 'kakima',
  // Gujarati
  'ben', 'kuka', 'bhaishree'
];

/**
 * Strips regional honorifics and normalizes customer name string
 */
export function cleanCustomerName(name) {
  if (!name) return '';
  let cleaned = name.toLowerCase().trim();

  // Strip common filler prefixes
  cleaned = cleaned.replace(/^(shri|shree|mr|mrs|dr|thiru|sri)\.?\s+/i, '');

  // Strip parenthetical notes like (Teacher) or (Chennai)
  cleaned = cleaned.replace(/\s*\([^)]*\)/g, '');

  // Strip regional honorific tokens
  const words = cleaned.split(/\s+/).filter(w => {
    return !PAN_INDIA_HONORIFICS.includes(w);
  });

  return words.join(' ').trim();
}

/**
 * Levenshtein distance for string edit calculation
 */
export function levenshteinDistance(a, b) {
  if (!a || !b) return (a || b).length;
  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Phonetic transformer adapted for pan-Indian transliterations
 */
export function indicPhoneticCode(str) {
  if (!str) return '';
  let s = str.toLowerCase().trim();

  s = s.replace(/sh/g, 's')
       .replace(/ch/g, 'c')
       .replace(/ph/g, 'f')
       .replace(/th/g, 't')
       .replace(/dh/g, 'd')
       .replace(/kh/g, 'k')
       .replace(/gh/g, 'g')
       .replace(/bh/g, 'b')
       .replace(/w/g, 'v')
       .replace(/y/g, 'i')
       .replace(/ee/g, 'i')
       .replace(/oo/g, 'u');

  s = s.replace(/([a-z])\1+/g, '$1');

  if (s.length > 1) {
    const first = s[0];
    const rest = s.slice(1).replace(/[aeiou]/g, '');
    return (first + rest).toUpperCase();
  }

  return s.toUpperCase();
}

/**
 * Phonetic Match and Ambiguity Detector with Pan-India customer recognition
 */
export function matchCustomerWithAmbiguityCheck(spokenName, customers) {
  if (!spokenName || !customers || customers.length === 0) {
    return {
      match: null,
      isAmbiguous: false,
      candidates: [],
      clarificationPrompt: null
    };
  }

  const queryClean = cleanCustomerName(spokenName);
  const queryPhonetic = indicPhoneticCode(queryClean);

  const scored = customers.map(cust => {
    const custClean = cleanCustomerName(cust.name);
    const firstName = custClean.split(' ')[0];
    const custPhonetic = indicPhoneticCode(firstName);

    // Exact string match check
    if (custClean === queryClean) {
      return { customer: cust, score: 1.0, distance: 0, phoneticExact: true, hasSurname: true };
    }
    if (firstName === queryClean) {
      return { customer: cust, score: 0.92, distance: 0, phoneticExact: true, hasSurname: false };
    }

    // Levenshtein distance on first name
    const editDist = levenshteinDistance(firstName, queryClean);
    const maxLen = Math.max(firstName.length, queryClean.length);
    const textSimilarity = 1 - (editDist / maxLen);

    // Phonetic similarity
    const phoneticDist = levenshteinDistance(custPhonetic, queryPhonetic);
    const phoneticSimilarity = 1 - (phoneticDist / Math.max(custPhonetic.length, queryPhonetic.length, 1));

    const score = (textSimilarity * 0.45) + (phoneticSimilarity * 0.55);

    return {
      customer: cust,
      score,
      distance: editDist,
      phoneticDist,
      phoneticExact: custPhonetic === queryPhonetic
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const top1 = scored[0];
  const top2 = scored[1];

  // Collision detection (e.g. Ramesh vs Rakesh, Suresh vs Mukesh)
  const isCloseScore = top2 && (top1.score - top2.score < 0.15) && (top2.score > 0.75);
  const isHighCollisionPair = top2 && (top1.score - top2.score < 0.25) && (
    (top1.customer.name.toLowerCase().includes('ramesh') && top2.customer.name.toLowerCase().includes('rakesh')) ||
    (top1.customer.name.toLowerCase().includes('rakesh') && top2.customer.name.toLowerCase().includes('ramesh')) ||
    (top1.customer.name.toLowerCase().includes('suresh') && top2.customer.name.toLowerCase().includes('mukesh')) ||
    (top1.customer.name.toLowerCase().includes('mukesh') && top2.customer.name.toLowerCase().includes('suresh'))
  );

  if ((isCloseScore || isHighCollisionPair) && top1.score < 0.95) {
    const c1 = top1.customer;
    const c2 = top2.customer;

    return {
      match: null,
      isAmbiguous: true,
      candidates: [c1, c2],
      clarificationPrompt: `${c1.name} ya ${c2.name}? Kiske khate me likhna hai?`
    };
  }

  // Strong confident match threshold
  if (top1 && top1.score >= 0.68) {
    return {
      match: top1.customer,
      isAmbiguous: false,
      candidates: [top1.customer],
      confidence: Math.round(top1.score * 100),
      clarificationPrompt: null
    };
  }

  // New customer registration on the fly
  return {
    match: { id: 'new_' + Date.now(), name: spokenName.trim() + ' (Naya Customer)', balance: 0, isNew: true },
    isAmbiguous: false,
    candidates: [],
    confidence: 50,
    clarificationPrompt: null
  };
}

export const INDIAN_HONORIFICS = PAN_INDIA_HONORIFICS;
