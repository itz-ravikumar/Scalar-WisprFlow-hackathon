/**
 * Pan-India Spoken Number Parser for Kirana Transactions
 * Handles:
 * - Hindi / Hinglish (ek, do, teen... dedh sau, dhai sau, paune teen sau, sawa sau)
 * - Marathi (don, teen, char, paach... dhedshe [150], adichshe [250], she)
 * - Gujarati (ek, be, tran, chaar... dodi-so [150], adi-so [250], so)
 * - Tamil (ondru, irandu, moondru... nooru [100], irunooru [200], aayiram [1000])
 * - Telugu (okati, rendu, moodu... vanda [100], rendu vandalu [200], veyyi [1000])
 * - Bengali (æk, dui, tin... æksho [100], duisho [200], hazar [1000], dedh-sho [150])
 * - Kannada (ondu, eradu, mooru... nooru [100], innooru [200], saavira [1000])
 * - Punjabi (ikk, do, tinn... sau [100], dedh sau [150], dhai sau [250], hazaar)
 * - English / Hinglish numbers
 */

export const MULTILINGUAL_NUMBER_WORDS = {
  // --- HINDI / HINGLISH ---
  'ek': 1, 'do': 2, 'teen': 3, 'chaar': 4, 'char': 4, 'paanch': 5, 'panch': 5,
  'chhah': 6, 'che': 6, 'chhe': 6, 'saat': 7, 'sat': 7, 'aath': 8, 'ath': 8, 'nau': 9, 'no': 9, 'das': 10,
  'gyaarah': 11, 'gyara': 11, 'baarah': 12, 'bara': 12, 'terah': 13, 'tera': 13,
  'chaudah': 14, 'chouda': 14, 'pandrah': 15, 'pandra': 15, 'solah': 16, 'sola': 16,
  'satrah': 17, 'satra': 17, 'athaarah': 18, 'unnees': 19, 'bees': 20, 'bis': 20,
  'tees': 30, 'chaalees': 40, 'chalis': 40, 'pachaas': 50, 'pachas': 50,
  'saath': 60, 'sattar': 70, 'assee': 80, 'assi': 80, 'nabbe': 90,
  'sau': 100, 'so': 100, 'hazaar': 1000, 'hazar': 1000, 'hajaar': 1000, 'lakh': 100000,

  // --- MARATHI ---
  'don': 2, 'paach': 5, 'saha': 6, 'daha': 10, 'akara': 11, 'bara': 12, 'tera': 13,
  'chaudha': 14, 'pandhra': 15, 'sola': 16, 'satra': 17, 'athra': 18, 'ekonis': 19, 'vees': 20,
  'she': 100, 'shambhar': 100, 'dhedshe': 150, 'adichshe': 250, 'donshe': 200, 'teenshe': 300,
  'paachshe': 500,

  // --- GUJARATI ---
  'be': 2, 'tran': 3, 'chha': 6, 'nav': 9, 'dodi-so': 150, 'dodiso': 150, 'adi-so': 250, 'adiso': 250,
  'transo': 300, 'charso': 400, 'panchso': 500,

  // --- BENGALI ---
  'æk': 1, 'dui': 2, 'tin': 3, 'chhoy': 6, 'aat': 8, 'noy': 9, 'dosh': 10, 'bish': 20,
  'ponchash': 50, 'æksho': 100, 'eksho': 100, 'duisho': 200, 'tinsho': 300, 'charsho': 400,
  'pachsho': 500, 'dedhsho': 150, 'dedh-sho': 150,

  // --- TAMIL ---
  'ondru': 1, 'onnu': 1, 'irandu': 2, 'rendu': 2, 'moondru': 3, 'moonu': 3, 'naangu': 4, 'naalu': 4,
  'aindhu': 5, 'anju': 5, 'aaru': 6, 'yezhu': 7, 'elu': 7, 'ettu': 8, 'onbadhu': 9, 'ombadhu': 9,
  'pathu': 10, 'irubadhu': 20, 'iruvadhu': 20, 'muppadhu': 30, 'naappadhu': 40, 'aimbadhu': 50,
  'aimbathu': 50, 'nooru': 100, 'irunooru': 200, 'munnooru': 300, 'naanooru': 400, 'aiyanooru': 500,
  'aayiram': 1000,

  // --- TELUGU ---
  'okati': 1, 'rendu': 2, 'moodu': 3, 'naalugu': 4, 'nalugu': 4, 'aidu': 5, 'ayidu': 5,
  'yedu': 7, 'enimidi': 8, 'tommidi': 9, 'padi': 10, 'iravai': 20, 'muppai': 30, 'nalabhai': 40,
  'yaabhai': 50, 'yabhai': 50, 'vanda': 100, 'vandalu': 100, 'veyyi': 1000,

  // --- KANNADA ---
  'ondu': 1, 'eradu': 2, 'mooru': 3, 'naalku': 4, 'entu': 8, 'ombattu': 9, 'hattu': 10,
  'ippattu': 20, 'aivathu': 50, 'innooru': 200, 'saavira': 1000,

  // --- PUNJABI ---
  'ikk': 1, 'tinn': 3, 'panj': 5, 'satt': 7, 'veeh': 20, 'panjah': 50,

  // --- ENGLISH ---
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17,
  'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
  'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90, 'hundred': 100, 'thousand': 1000, 'lakh': 100000
};

/**
 * Universal Multilingual Spoken Number Parser
 * Parses numbers across Hindi, Tamil, Telugu, Marathi, Bengali, Gujarati, Kannada, Punjabi, and English.
 */
export function parseIndicSpokenAmount(text) {
  if (!text) return null;
  const raw = text.toLowerCase()
    .replace(/[₹$,]/g, '')
    .replace(/\broopayalu|roobai|roopayi|rupaye|rupiya|taka|rs|inr\b/g, '')
    .trim();

  // 1. Direct digit match (e.g. "250", "1500")
  const digitMatch = raw.match(/\b\d+(\.\d{1,2})?\b/);
  if (digitMatch) {
    const val = parseFloat(digitMatch[0]);
    if (!isNaN(val) && val > 0) return Math.round(val);
  }

  // 2. Regional direct colloquial fractions
  // Marathi
  if (/\b(dhedshe|dhed-she)\b/.test(raw)) return 150;
  if (/\b(adichshe|adich-she)\b/.test(raw)) return 250;
  // Gujarati
  if (/\b(dodi-so|dodiso)\b/.test(raw)) return 150;
  if (/\b(adi-so|adiso)\b/.test(raw)) return 250;
  // Bengali
  if (/\b(dedhsho|dedh-sho)\b/.test(raw)) return 150;

  // Hindi colloquial fractions
  if (/\b(dedh|derh|dhedh)\s+(sau|so)\b/.test(raw)) return 150;
  if (/\b(dedh|derh|dhedh)\s+(hazaar|hazar|hajaar)\b/.test(raw)) return 1500;
  if (/\b(dedh|derh)\b/.test(raw) && !/\b(sau|hazaar|hazar)\b/.test(raw)) return 150;

  if (/\b(dhai|dhaai|dayee)\s+(sau|so)\b/.test(raw)) return 250;
  if (/\b(dhai|dhaai|dayee)\s+(hazaar|hazar|hajaar)\b/.test(raw)) return 2500;
  if (/\b(dhai|dhaai)\b/.test(raw)) return 250;

  // "paune" (quarter less: paune teen sau = 275)
  const pauneSauMatch = raw.match(/\bpaune?\s+(\w+)\s+(sau|so)\b/);
  if (pauneSauMatch) {
    const base = MULTILINGUAL_NUMBER_WORDS[pauneSauMatch[1]] || 2;
    return (base - 1) * 100 + 75;
  }
  if (/\bpaune?\s+(sau|so)\b/.test(raw)) return 75;

  // "sawa" (quarter more: sawa do sau = 225)
  const sawaSauMatch = raw.match(/\bsawaa?\s+(\w+)\s+(sau|so)\b/);
  if (sawaSauMatch) {
    const base = MULTILINGUAL_NUMBER_WORDS[sawaSauMatch[1]] || 1;
    return base * 100 + 25;
  }
  if (/\bsawaa?\s+(sau|so)\b/.test(raw)) return 125;

  // 3. Dravidian specific composite phrases
  // Tamil: "irunootri aimbathu" (250), "aiyanooru" (500), "rendu nooru" (200)
  if (/\birunootri\s+(aimbadhu|aimbathu)\b/.test(raw)) return 250;
  if (/\bmunnootri\s+(aimbadhu|aimbathu)\b/.test(raw)) return 350;

  // Telugu: "rendu vandala yaabhai" (250), "moodu vandalu" (300)
  if (/\brendu\s+vandala\s+yaabhai\b/.test(raw)) return 250;
  if (/\baidhu\s+vandalu\b/.test(raw)) return 500;

  // Bengali: "duisho ponchash" (250)
  if (/\bduisho\s+ponchash\b/.test(raw)) return 250;

  // 4. Tokenized parsing across all multilingual dictionaries
  const words = raw.split(/[\s-]+/);
  let total = 0;
  let current = 0;
  let foundNumber = false;

  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/[^\w]/g, '');
    if (!w) continue;

    const val = MULTILINGUAL_NUMBER_WORDS[w];
    if (val !== undefined) {
      foundNumber = true;
      if (val === 100) {
        if (current === 0) current = 1;
        current = current * 100;
        total += current;
        current = 0;
      } else if (val === 1000) {
        if (current === 0) current = 1;
        current = current * 1000;
        total += current;
        current = 0;
      } else if (val === 100000) {
        if (current === 0) current = 1;
        current = current * 100000;
        total += current;
        current = 0;
      } else {
        current += val;
      }
    }
  }

  total += current;
  if (foundNumber && total > 0) {
    return total;
  }

  return null;
}

/**
 * Format a numeric amount to human-readable Indian currency representation
 */
export function formatIndianCurrency(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0';
  return '₹' + amount.toLocaleString('en-IN');
}

/**
 * Convert number to natural spoken representation for TTS read-backs
 */
export function numberToRegionalSpoken(amount, langCode = 'hi') {
  if (!amount || isNaN(amount)) return 'kuch rupaye';

  // Fractional specials
  if (langCode.startsWith('mr')) {
    if (amount === 150) return 'dhedshe';
    if (amount === 250) return 'adichshe';
  } else if (langCode.startsWith('gu')) {
    if (amount === 150) return 'dodi-so';
    if (amount === 250) return 'adi-so';
  } else if (langCode.startsWith('ta')) {
    if (amount === 250) return 'irunootri aimbadhu';
  } else if (langCode.startsWith('te')) {
    if (amount === 250) return 'rendu vandala yaabhai';
  } else if (langCode.startsWith('bn')) {
    if (amount === 150) return 'dedh-sho';
    if (amount === 250) return 'duisho ponchash';
  } else {
    if (amount === 150) return 'dedh sau';
    if (amount === 250) return 'dhai sau';
    if (amount === 75) return 'paune sau';
    if (amount === 125) return 'sawa sau';
  }

  return `${amount}`;
}

export const numberToHindiSpoken = (amt) => numberToRegionalSpoken(amt, 'hi');
