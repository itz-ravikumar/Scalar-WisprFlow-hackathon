/**
 * Pan-India Conversational Intent & Entity Extractor for Bol-Khata
 * Cross-lingual NLU supporting 8 regional Indian languages and Hinglish.
 */

import { parseIndicSpokenAmount, numberToRegionalSpoken } from './indicNumberParser.js';
import { matchCustomerWithAmbiguityCheck, cleanCustomerName, PAN_INDIA_HONORIFICS } from './phoneticMatcher.js';
import { getLexicon } from './i18n.js';

export const INTENTS = {
  RECORD_UDHAAR: 'RECORD_UDHAAR',       // Credit
  RECORD_JAMA: 'RECORD_JAMA',           // Payment
  CHECK_BALANCE: 'CHECK_BALANCE',       // Balance Query
  TRANSACTION_HISTORY: 'TRANSACTION_HISTORY',
  CONFIRMATION_YES: 'CONFIRMATION_YES', // Affirmation (Haan, Aama, Avunu, etc.)
  CONFIRMATION_NO: 'CONFIRMATION_NO',   // Negation (Nahi, Illai, Ledu, etc.)
  UNDO_LAST: 'UNDO_LAST',               // Rollback
  UNKNOWN: 'UNKNOWN'
};

/**
 * Classifies intent across Pan-India languages
 */
export function classifyIntent(text, langCode = 'hi') {
  const t = text.toLowerCase().trim();
  const lex = getLexicon(langCode);

  // 1. Direct one-word or short affirmation check
  const yesMatches = [
    'haan', 'ha', 'haa', 'theek hai', 'sahi hai', 'barabar', 'ok', 'okay', 'yes', 'yep', 'done',
    'aama', 'aamanga', 'sari', 'sariya', 'seri', 'correct',
    'avunu', 'sare', 'sarainade',
    'thik ache', 'thik', 'hnya', 'hoy',
    'ho', 'chaltai', 'sachu',
    'haudu', 'haanji'
  ];
  if (yesMatches.some(w => t === w || t.startsWith(w + ' '))) {
    return INTENTS.CONFIRMATION_YES;
  }

  // 2. Direct negation check
  const noMatches = [
    'nahi', 'na', 'no', 'nope', 'galat', 'cancel', 'ruko', 'stop',
    'illai', 'illa', 'vendaam', 'thappu',
    'kaadu', 'ledu', 'voddu',
    'bondho', 'nako', 'chukicha', 'nathi', 'khotu', 'beda'
  ];
  if (noMatches.some(w => t === w || t.startsWith(w + ' '))) {
    return INTENTS.CONFIRMATION_NO;
  }

  // 3. Undo / Rollback intent
  if (/\b(undo|wapas|galat|cancel|hatao|delete|galti|thavaraachu|pogu|vul|chuk|bhul|thappaagide)\b/i.test(t)) {
    return INTENTS.UNDO_LAST;
  }

  // 4. Balance inquiry across Indian languages
  // Hindi: "kitna baaki", Tamil: "yevalavu baaki", Telugu: "enta baaki", Marathi: "kiti baaki", Bengali: "koto baaki", Kannada: "yeshtu baaki", Punjabi: "kinna baaki"
  if (/\b(kitna|yevalavu|evvalavu|enta|kiti|ketla|koto|yeshtu|kinna)\s+(baaki|baki|dena|undi|ache|zale|thaya|ide|hoye|hai)\b/i.test(t) ||
      /\b(hisaab|lekkha|kanakku|balance)\b/i.test(t)) {
    return INTENTS.CHECK_BALANCE;
  }

  // 5. Daily Summary
  if (/\b(aaj ka hisaab|daily summary|aaj ka len den|pichla len den|total udhaar|total jama|moththa hisaabu)\b/i.test(t)) {
    return INTENTS.TRANSACTION_HISTORY;
  }

  // 6. Payment received (Jama / Varavu / Kuduthaachu / Chellimpu)
  if (/\b(jama|varavu|kuduthaachu|chellimpu|aagaye|aa gaye|diye|chukta|mil gaye|received|paid|pay kiya|wapas kiye|pavathi)\b/i.test(t)) {
    return INTENTS.RECORD_JAMA;
  }

  // 7. Credit (Udhaar / Kadan / Appu / Saala / Udhari / Baki)
  if (/\b(udhaar|udhar|kadan|appu|saala|udhari|baki|baaki|likh lo|likho|khate me|debit|de diya|le gaye)\b/i.test(t)) {
    return INTENTS.RECORD_UDHAAR;
  }

  return INTENTS.RECORD_UDHAAR;
}

/**
 * Extracts customer name token from multi-language utterance
 */
function extractCustomerNameToken(text) {
  let cleaned = text.trim();

  // Regex to match Indian names followed by regional honorifics
  const honorificRegex = new RegExp(`\\b([A-Za-z\u0900-\u0DFF]+)\\s+(${PAN_INDIA_HONORIFICS.join('|')})\\b`, 'i');
  const honMatch = cleaned.match(honorificRegex);
  if (honMatch) {
    return `${honMatch[1]} ${honMatch[2]}`;
  }

  // Common stop words across Indian retail tongues
  const stopWords = [
    'udhaar', 'udhar', 'kadan', 'appu', 'saala', 'udhari', 'jama', 'varavu', 'baaki', 'baki',
    'rupaye', 'roobai', 'roopayalu', 'roopayi', 'rupiya', 'taka', 'rs', 'inr', 'ka', 'ke', 'ki',
    'ne', 'ko', 'se', 'er', 'na', 'de', 'nu', 'ku', 'ki', 'avargal', 'likh', 'likho', 'do', 'sau',
    'hazaar', 'vanda', 'nooru', 'she', 'so', 'hajar', 'saavira', 'veyyi', 'dedh', 'dhai', 'adichshe',
    'dodi-so', 'adi-so', 'dedh-sho', 'irunootri', 'aimbadhu', 'yaabhai', 'ponchash', 'credit', 'debit',
    'balance', 'kitna', 'yevalavu', 'enta', 'kiti', 'ketla', 'koto', 'yeshtu', 'kinna', 'hai', 'undi',
    'ache', 'aahe', 'che', 'ide', 'sahi', 'sari', 'sare', 'barabar', 'thik'
  ];

  const words = cleaned.split(/\s+/);
  const potentialName = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/[^\w\u0900-\u0DFF]/g, '');
    const lowerW = w.toLowerCase();

    if (/\d+/.test(w) || stopWords.includes(lowerW)) {
      if (potentialName.length > 0) break;
      continue;
    }

    potentialName.push(w);
    if (potentialName.length >= 2) break;
  }

  return potentialName.join(' ').trim();
}

/**
 * Full Pan-India Parsing Pipeline
 */
export function parseSpokenTransaction(transcript, customers = [], langCode = 'hi') {
  if (!transcript || !transcript.trim()) {
    return {
      status: 'EMPTY',
      error: 'Awaaz sunayi nahi di (No voice detected)'
    };
  }

  const raw = transcript.trim();
  const intent = classifyIntent(raw, langCode);
  const lex = getLexicon(langCode);

  // Handle immediate conversational confirmations
  if (intent === INTENTS.CONFIRMATION_YES || intent === INTENTS.CONFIRMATION_NO) {
    return {
      status: 'CONFIRMATION_REPLY',
      intent,
      raw
    };
  }

  // Handle Undo
  if (intent === INTENTS.UNDO_LAST) {
    return {
      status: 'READY_TO_UNDO',
      intent,
      readBackText: langCode === 'ta' ? 'Kadaisi kanakkai cancel seiyapattadhu.' :
                    langCode === 'te' ? 'Chivari len den cancel cheyabadindi.' :
                    'Aapka aakhiri len-den cancel kar diya gaya hai.',
      raw
    };
  }

  // Handle Summary
  if (intent === INTENTS.TRANSACTION_HISTORY) {
    return {
      status: 'READY_SUMMARY',
      intent,
      readBackText: langCode === 'ta' ? 'Inraya kanakkai thiraiyil kaatugiren.' :
                    langCode === 'te' ? 'Eeroju hisaabu screen pai choopistunnanu.' :
                    'Aaj ka hisaab screen par dikha raha hoon.',
      raw
    };
  }

  // 1. Extract Amount (Multilingual)
  const amount = parseIndicSpokenAmount(raw);

  // 2. Extract Customer Name (Regional honorifics)
  const rawNameToken = extractCustomerNameToken(raw);

  // 3. Phonetic matching with collision check
  const phoneticResult = matchCustomerWithAmbiguityCheck(rawNameToken, customers);

  // 4. Handle Balance Inquiry
  if (intent === INTENTS.CHECK_BALANCE) {
    if (phoneticResult.isAmbiguous) {
      return {
        status: 'AMBIGUOUS_NAME',
        intent,
        candidates: phoneticResult.candidates,
        clarificationPrompt: lex.formatAmbiguityPrompt(phoneticResult.candidates[0].name, phoneticResult.candidates[1].name),
        raw
      };
    }

    const matchedCust = phoneticResult.match;
    if (matchedCust) {
      const balanceText = lex.formatBalanceResponse(matchedCust.name, matchedCust.balance);
      return {
        status: 'BALANCE_RESULT',
        intent,
        customer: matchedCust,
        balance: matchedCust.balance,
        readBackText: balanceText,
        raw
      };
    } else {
      return {
        status: 'CLARIFICATION_REQUIRED',
        intent,
        missing: 'CUSTOMER_NAME',
        clarificationPrompt: 'Kiska hisaab check karna hai? Naam bataiye.',
        raw
      };
    }
  }

  // 5. Handle Ambiguity
  if (phoneticResult.isAmbiguous) {
    const c1 = phoneticResult.candidates[0].name;
    const c2 = phoneticResult.candidates[1].name;
    return {
      status: 'AMBIGUOUS_NAME',
      intent,
      amount,
      candidates: phoneticResult.candidates,
      clarificationPrompt: lex.formatAmbiguityPrompt(c1, c2),
      raw
    };
  }

  // 6. Handle Clarifications
  if (!amount && !rawNameToken) {
    return {
      status: 'CLARIFICATION_REQUIRED',
      missing: 'BOTH',
      clarificationPrompt: 'Kiske naam par kitna rupaya likhna hai?',
      raw
    };
  }

  if (!amount) {
    const custName = phoneticResult.match ? phoneticResult.match.name : rawNameToken;
    return {
      status: 'CLARIFICATION_REQUIRED',
      missing: 'AMOUNT',
      customer: phoneticResult.match,
      clarificationPrompt: lex.formatClarificationPrompt(custName),
      raw
    };
  }

  if (!phoneticResult.match && !rawNameToken) {
    return {
      status: 'CLARIFICATION_REQUIRED',
      missing: 'CUSTOMER_NAME',
      amount,
      clarificationPrompt: `${amount} rupaye kiske khate me likhne hain?`,
      raw
    };
  }

  // 7. Confident transaction parsed
  const customer = phoneticResult.match || {
    id: 'new_' + Date.now(),
    name: rawNameToken,
    balance: 0,
    isNew: true
  };

  const isUdhaar = intent === INTENTS.RECORD_UDHAAR;
  const spokenAmountText = numberToRegionalSpoken(amount, langCode);

  // Format two-party audible read-back in customer's regional language!
  const readBackText = lex.formatReadBack(customer.name, spokenAmountText, isUdhaar);
  const englishReadBack = `${customer.name}, ₹${amount} ${isUdhaar ? 'credit' : 'payment received'}. Correct?`;

  return {
    status: 'CONFIRMATION_PENDING',
    intent,
    customer,
    amount,
    isUdhaar,
    actionType: isUdhaar ? 'UDHAAR' : 'JAMA',
    readBackText,
    englishReadBack,
    confidence: phoneticResult.confidence || 90,
    timestamp: new Date().toISOString(),
    raw
  };
}
