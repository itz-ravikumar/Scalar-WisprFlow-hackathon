/**
 * Pan-India Internationalization (i18n) & Regional Linguistic Configuration
 * Supports 8 scheduled Indian languages + Hinglish / Indian English.
 */

export const SUPPORTED_LANGUAGES = [
  { id: 'hi', name: 'हिन्दी', englishName: 'Hindi', code: 'hi-IN', region: 'North / Central', flag: '🇮🇳' },
  { id: 'ta', name: 'தமிழ்', englishName: 'Tamil', code: 'ta-IN', region: 'Tamil Nadu', flag: '🌴' },
  { id: 'te', name: 'తెలుగు', englishName: 'Telugu', code: 'te-IN', region: 'Andhra / Telangana', flag: '🏛️' },
  { id: 'bn', name: 'বাংলা', englishName: 'Bengali', code: 'bn-IN', region: 'West Bengal / East', flag: '🐅' },
  { id: 'mr', name: 'मराठी', englishName: 'Marathi', code: 'mr-IN', region: 'Maharashtra', flag: '🚩' },
  { id: 'gu', name: 'ગુજરાતી', englishName: 'Gujarati', code: 'gu-IN', region: 'Gujarat', flag: '🪁' },
  { id: 'kn', name: 'ಕನ್ನಡ', englishName: 'Kannada', code: 'kn-IN', region: 'Karnataka', flag: '🐘' },
  { id: 'pa', name: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', code: 'pa-IN', region: 'Punjab', flag: '🌾' },
  { id: 'en', name: 'English', englishName: 'Indian English', code: 'en-IN', region: 'Pan-India / Hinglish', flag: '🌐' }
];

export const REGIONAL_LEXICONS = {
  'hi': {
    currencyWord: 'rupaye',
    creditTerm: 'udhaar',
    paymentTerm: 'jama',
    balanceTerm: 'baaki',
    yesTerms: ['haan', 'ha', 'haa', 'theek hai', 'sahi hai', 'barabar', 'ok'],
    noTerms: ['nahi', 'na', 'galat', 'cancel', 'ruko'],
    undoTerms: ['undo', 'wapas', 'galat', 'cancel', 'galti se'],
    balanceQueryTerms: ['kitna baaki', 'hisaab batao', 'kitna hua', 'balance'],
    confirmPrompt: 'Sahi hai?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ${amountText} rupaye ${isCredit ? 'udhaar' : 'jama'}. Sahi hai?`,
    formatClarificationPrompt: (name) => 
      `${name} ke khate me kitne rupaye likhne hain?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} ya ${c2}? Kiske khate me likhna hai?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `${name} ka kul ₹${balance} udhaar baaki hai.` : `${name} ka koi udhaar baaki nahi hai. Hisaab barabar hai.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nNamaste *${customerName}* ji,\nAapke khate ka taza hisaab (${dateStr}):\n\n📌 *Kul Udhaar Baaki:* ₹${balance}\n\nAap UPI ya cash se dukaan par bhugtan kar sakte hain.\n_Bol-Khata Digital Voice Ledger dwara satyapit._ 🙏`
  },

  'ta': {
    currencyWord: 'roobai',
    creditTerm: 'kadan',
    paymentTerm: 'varavu',
    balanceTerm: 'baaki',
    yesTerms: ['aama', 'aamanga', 'sari', 'sariya', 'seri', 'correct', 'ok'],
    noTerms: ['illai', 'illa', 'vendaam', 'thappu', 'cancel'],
    undoTerms: ['thavaraachu', 'cancel pannu', 'maathu', 'undo'],
    balanceQueryTerms: ['yevalavu baaki', 'evvalavu', 'kanakku sollu', 'balance'],
    confirmPrompt: 'Sariya?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ${amountText} roobai ${isCredit ? 'kadan' : 'varavu'}. Sariya?`,
    formatClarificationPrompt: (name) => 
      `${name} kanakkil evvalavu roobai ezhudha vendum?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} alladhu ${c2}? Yaar kanakkil ezhudha vendum?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `${name} kanakkil motham ₹${balance} baaki ulladhu.` : `${name} kanakkil baaki yedhum illai. Kanakku mudindhadhu.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nVanakkam *${customerName}*,\nUngal kadan kanakkil taza hisaab (${dateStr}):\n\n📌 *Moththa Baaki:* ₹${balance}\n\nNeengal UPI alladhu cash moolam seluthalaam.\n_Bol-Khata Digital Voice Ledger satyapit._ 🙏`
  },

  'te': {
    currencyWord: 'roopayalu',
    creditTerm: 'appu',
    paymentTerm: 'jama',
    balanceTerm: 'baaki',
    yesTerms: ['avunu', 'sare', 'correct', 'sarainade', 'ayithe', 'ok'],
    noTerms: ['kaadu', 'ledu', 'voddu', 'tappu', 'cancel'],
    undoTerms: ['pogu', 'cancel cheyyi', 'tappu ayindi', 'undo'],
    balanceQueryTerms: ['enta baaki', 'enta undi', 'lekkalu cheppu', 'balance'],
    confirmPrompt: 'Sarenena?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ${amountText} roopayalu ${isCredit ? 'appu' : 'jama'}. Sarenena?`,
    formatClarificationPrompt: (name) => 
      `${name} khataalo entha roopayalu raayali?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} gaara leka ${c2} gaara? Evaru khataalo raayali?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `${name} ki motham ₹${balance} baaki undi.` : `${name} ki yelaanti baaki ledu. Khata saripoyindi.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nNamaskaram *${customerName}* garu,\nMee khataa taza hisaabu (${dateStr}):\n\n📌 *Motham Baaki:* ₹${balance}\n\nMeeru UPI leda cash dwara chellinchavachu.\n_Bol-Khata Voice Ledger dwara pramaneekarinchabadindi._ 🙏`
  },

  'bn': {
    currencyWord: 'taka',
    creditTerm: 'baaki',
    paymentTerm: 'jama',
    balanceTerm: 'dena',
    yesTerms: ['thik ache', 'thik', 'hnya', 'hyan', 'hoy', 'ok'],
    noTerms: ['na', 'vul', 'thik na', 'bondho', 'cancel'],
    undoTerms: ['vul hoyeche', 'cancel koro', 'ferot nao', 'undo'],
    balanceQueryTerms: ['koto baaki', 'hisaab koto', 'hisaab bolo', 'balance'],
    confirmPrompt: 'Thik ache ki?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ${amountText} taka ${isCredit ? 'baaki' : 'jama'}. Thik ache ki?`,
    formatClarificationPrompt: (name) => 
      `${name} er khatay koto taka likhte hobe?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} na ${c2}? Kar khatay likhte hobe?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `${name} er mot ₹${balance} baaki ache.` : `${name} er kono baaki nei. Hisaab porishkar.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nNomoshkar *${customerName}* babu,\nApnar khatar hisaab (${dateStr}):\n\n📌 *Mot Baaki:* ₹${balance}\n\nApni UPI ba nogode dukane joma dite paren.\n_Bol-Khata Digital Voice Ledger darun satyapit._ 🙏`
  },

  'mr': {
    currencyWord: 'rupaye',
    creditTerm: 'udhari',
    paymentTerm: 'jama',
    balanceTerm: 'baaki',
    yesTerms: ['ho', 'hoy', 'barobar', 'theek', 'chaltai', 'ok'],
    noTerms: ['nahi', 'nako', 'chukicha', 'cancel'],
    undoTerms: ['chuk zali', 'cancel kara', 'parat ghya', 'undo'],
    balanceQueryTerms: ['kiti baaki', 'hisaab sanga', 'kiti zale', 'balance'],
    confirmPrompt: 'Barobar aahe ka?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ${amountText} rupaye ${isCredit ? 'udhari' : 'jama'}. Barobar aahe ka?`,
    formatClarificationPrompt: (name) => 
      `${name} chya khatyat kiti rupaye lihayche aahet?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} ki ${c2}? Konachya khatyat lihayche?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `${name} chi ekun ₹${balance} udhari baaki aahe.` : `${name} chi kahihi baaki nahi. Hisaab purna zala.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nNamaskar *${customerName}*,\nTumchya khatyacha taaja hisaab (${dateStr}):\n\n📌 *Ekun Udhari Baaki:* ₹${balance}\n\nTumhi UPI kinva cash dwara dukanaat deyu shakta.\n_Bol-Khata Digital Voice Ledger dwara satyapit._ 🙏`
  },

  'gu': {
    currencyWord: 'rupiya',
    creditTerm: 'udhar',
    paymentTerm: 'jama',
    balanceTerm: 'baaki',
    yesTerms: ['haa', 'ha', 'barabar', 'theek', 'sachu', 'ok'],
    noTerms: ['na', 'nathi', 'khotu', 'cancel'],
    undoTerms: ['bhul thai', 'cancel karo', 'undo'],
    balanceQueryTerms: ['ketla baaki', 'hisaab aapo', 'ketla thaya', 'balance'],
    confirmPrompt: 'Barabar che?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ${amountText} rupiya ${isCredit ? 'udhar' : 'jama'}. Barabar che?`,
    formatClarificationPrompt: (name) => 
      `${name} na khatama ketla rupiya lakhvana che?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} ke ${c2}? Kona khatama lakhvu?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `${name} na kul ₹${balance} udhar baaki che.` : `${name} nu koi baaki nathi. Hisaab chukto thayo.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nNamaste *${customerName}* bhai,\nTamar khata no hisaab (${dateStr}):\n\n📌 *Kul Baaki:* ₹${balance}\n\nTame UPI athva cash thi dukan par aapi shako cho.\n_Bol-Khata Digital Voice Ledger dwara satyapit._ 🙏`
  },

  'kn': {
    currencyWord: 'roopayi',
    creditTerm: 'saala',
    paymentTerm: 'jama',
    balanceTerm: 'baaki',
    yesTerms: ['haudu', 'sari', 'correct', 'ok'],
    noTerms: ['illa', 'beda', 'thappu', 'cancel'],
    undoTerms: ['thappaagide', 'cancel maadi', 'undo'],
    balanceQueryTerms: ['yeshtu baaki', 'lekkha heli', 'balance'],
    confirmPrompt: 'Sariyaagideya?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ${amountText} roopayi ${isCredit ? 'saala' : 'jama'}. Sariyaagideya?`,
    formatClarificationPrompt: (name) => 
      `${name} khatheyalli eshtu roopayi bareyabeku?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} athava ${c2}? Yaara khatheyalli bareyabeku?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `${name} avara mottha ₹${balance} saala baaki ide.` : `${name} avara yavude baaki illa. Lekka sari aagide.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nNamaskara *${customerName}* avare,\nNimma khateya hisaabu (${dateStr}):\n\n📌 *Moththa Baaki:* ₹${balance}\n\nNeevu UPI athava cash moolaka dukanadalli kodabahudu.\n_Bol-Khata Digital Voice Ledger satyapit._ 🙏`
  },

  'pa': {
    currencyWord: 'rupaye',
    creditTerm: 'udhaar',
    paymentTerm: 'jama',
    balanceTerm: 'baaki',
    yesTerms: ['haanji', 'haan', 'theek hai', 'sahi hai', 'bilkul', 'ok'],
    noTerms: ['nahi', 'na', 'galat', 'cancel'],
    undoTerms: ['galti ho gayi', 'cancel karo', 'undo'],
    balanceQueryTerms: ['kinna baaki', 'hisaab daso', 'kinne hoye', 'balance'],
    confirmPrompt: 'Sahi hai ji?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ${amountText} rupaye ${isCredit ? 'udhaar' : 'jama'}. Sahi hai ji?`,
    formatClarificationPrompt: (name) => 
      `${name} de khate vich kinne rupaye likhne han?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} ya ${c2}? Kide khate vich likhna hai?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `${name} da kul ₹${balance} udhaar baaki hai.` : `${name} da koi udhaar baaki nahi. Hisaab barabar hai ji.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nSat Sri Akal *${customerName}* ji,\nTuhade khate da taza hisaab (${dateStr}):\n\n📌 *Kul Baaki:* ₹${balance}\n\nTusi UPI ya cash naal dukan te de sakde ho.\n_Bol-Khata Digital Voice Ledger dwara satyapit._ 🙏`
  },

  'en': {
    currencyWord: 'rupees',
    creditTerm: 'credit',
    paymentTerm: 'payment',
    balanceTerm: 'balance',
    yesTerms: ['yes', 'yeah', 'yep', 'correct', 'right', 'ok', 'okay', 'done'],
    noTerms: ['no', 'nope', 'wrong', 'cancel', 'stop'],
    undoTerms: ['undo', 'cancel', 'mistake', 'revert'],
    balanceQueryTerms: ['how much balance', 'check balance', 'what is the balance', 'how much due'],
    confirmPrompt: 'Is this correct?',
    formatReadBack: (name, amountText, isCredit) => 
      `${name}, ₹${amountText} ${isCredit ? 'credit' : 'payment received'}. Is this correct?`,
    formatClarificationPrompt: (name) => 
      `How much amount to record for ${name}?`,
    formatAmbiguityPrompt: (c1, c2) => 
      `${c1} or ${c2}? Which customer ledger?`,
    formatBalanceResponse: (name, balance) => 
      balance > 0 ? `Total outstanding balance for ${name} is ₹${balance}.` : `No balance pending for ${name}. Account is settled.`,
    whatsAppTemplate: (shopName, customerName, balance, dateStr) => 
      `*${shopName}* 🛍️\n\nHello *${customerName}*,\nYour updated ledger balance as of (${dateStr}):\n\n📌 *Total Outstanding Balance:* ₹${balance}\n\nYou may pay via UPI or cash at the counter.\n_Verified by Bol-Khata Digital Voice Ledger._ 🙏`
  }
};

/**
 * Returns lexicon for language code or falls back to Hindi
 */
export function getLexicon(langCode = 'hi') {
  const shortCode = (langCode || 'hi').substring(0, 2).toLowerCase();
  return REGIONAL_LEXICONS[shortCode] || REGIONAL_LEXICONS['hi'];
}
