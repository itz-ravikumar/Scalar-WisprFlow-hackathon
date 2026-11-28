/**
 * Pan-India Customer Database and Regional Preset Scenarios
 * Seeded with authentic customer records from Tamil Nadu, Telangana,
 * Maharashtra, Bengal, Gujarat, Karnataka, Punjab, and Delhi.
 */

export const INITIAL_CUSTOMERS = [
  // North / Hindi / Hinglish
  {
    id: 'cust_01',
    name: 'Sharma ji',
    phone: '+91 98101 23456',
    address: 'Gali No. 3, Near Water Tank, Delhi',
    region: 'North',
    balance: 1450,
    lastTransactionDate: '2026-11-19T18:30:00Z',
    transactions: [
      { id: 'tx_101', type: 'UDHAAR', amount: 450, note: 'Atta & Mustard Oil', date: '2026-11-15T09:15:00Z', confirmedBy: 'voice' },
      { id: 'tx_102', type: 'JAMA', amount: 500, note: 'Cash payment', date: '2026-11-17T19:40:00Z', confirmedBy: 'voice' },
      { id: 'tx_103', type: 'UDHAAR', amount: 1500, note: 'Monthly groceries', date: '2026-11-19T18:30:00Z', confirmedBy: 'voice' }
    ]
  },
  {
    id: 'cust_02',
    name: 'Ramesh Gupta',
    phone: '+91 98712 34567',
    address: 'Flat 204, Shivam Enclave, Noida',
    region: 'North',
    balance: 320,
    lastTransactionDate: '2026-11-18T10:10:00Z',
    transactions: [
      { id: 'tx_201', type: 'UDHAAR', amount: 320, note: 'Milk, bread & sugar', date: '2026-11-18T10:10:00Z', confirmedBy: 'voice' }
    ]
  },
  {
    id: 'cust_03',
    name: 'Rakesh Verma', // Close phonetically to Ramesh Gupta!
    phone: '+91 98991 87654',
    address: 'House 42, Main Bazaar Road, Ghaziabad',
    region: 'North',
    balance: 850,
    lastTransactionDate: '2026-11-17T11:20:00Z',
    transactions: [
      { id: 'tx_301', type: 'UDHAAR', amount: 850, note: 'Ghee & spices', date: '2026-11-17T11:20:00Z', confirmedBy: 'voice' }
    ]
  },

  // South: Tamil Nadu
  {
    id: 'cust_ta_01',
    name: 'Murugan Anna',
    phone: '+91 94440 12345',
    address: '14, Car Street, Mylapore, Chennai',
    region: 'Tamil Nadu',
    balance: 920,
    lastTransactionDate: '2026-11-19T17:15:00Z',
    transactions: [
      { id: 'tx_ta_101', type: 'UDHAAR', amount: 920, note: 'Ponni Rice & Gingelly Oil', date: '2026-11-19T17:15:00Z', confirmedBy: 'voice' }
    ]
  },
  {
    id: 'cust_ta_02',
    name: 'Kumar Avargale',
    phone: '+91 98401 55667',
    address: '22, North Mada Street, Madurai',
    region: 'Tamil Nadu',
    balance: 250,
    lastTransactionDate: '2026-11-18T09:30:00Z',
    transactions: [
      { id: 'tx_ta_201', type: 'UDHAAR', amount: 250, note: 'Coffee powder & biscuits', date: '2026-11-18T09:30:00Z', confirmedBy: 'voice' }
    ]
  },

  // South: Andhra & Telangana (Telugu)
  {
    id: 'cust_te_01',
    name: 'Rao Garu',
    phone: '+91 98480 98765',
    address: 'Road No. 12, Banjara Hills, Hyderabad',
    region: 'Telangana',
    balance: 1100,
    lastTransactionDate: '2026-11-19T19:00:00Z',
    transactions: [
      { id: 'tx_te_101', type: 'UDHAAR', amount: 1100, note: 'Sona Masoori Rice', date: '2026-11-19T19:00:00Z', confirmedBy: 'voice' }
    ]
  },
  {
    id: 'cust_te_02',
    name: 'Venkat Anna',
    phone: '+91 94401 33445',
    address: 'Kothapet Market, Vijayawada',
    region: 'Andhra Pradesh',
    balance: 380,
    lastTransactionDate: '2026-11-17T14:20:00Z',
    transactions: [
      { id: 'tx_te_201', type: 'UDHAAR', amount: 380, note: 'Chilli powder & pulses', date: '2026-11-17T14:20:00Z', confirmedBy: 'voice' }
    ]
  },

  // West: Maharashtra (Marathi)
  {
    id: 'cust_mr_01',
    name: 'Patil Kaka',
    phone: '+91 98220 54321',
    address: 'Sadashiv Peth, Pune',
    region: 'Maharashtra',
    balance: 750,
    lastTransactionDate: '2026-11-18T18:40:00Z',
    transactions: [
      { id: 'tx_mr_101', type: 'UDHAAR', amount: 750, note: 'Jowar flour & Groundnut oil', date: '2026-11-18T18:40:00Z', confirmedBy: 'voice' }
    ]
  },
  {
    id: 'cust_mr_02',
    name: 'Deshmukh Bhau',
    phone: '+91 98230 11998',
    address: 'Shivaji Chowk, Kolhapur',
    region: 'Maharashtra',
    balance: 0,
    lastTransactionDate: '2026-11-16T12:10:00Z',
    transactions: [
      { id: 'tx_mr_201', type: 'JAMA', amount: 500, note: 'Full settlement', date: '2026-11-16T12:10:00Z', confirmedBy: 'voice' }
    ]
  },

  // East: West Bengal (Bengali)
  {
    id: 'cust_bn_01',
    name: 'Mukherjee Babu',
    phone: '+91 98300 45678',
    address: 'Shyambazar Five-Point, Kolkata',
    region: 'West Bengal',
    balance: 620,
    lastTransactionDate: '2026-11-19T11:20:00Z',
    transactions: [
      { id: 'tx_bn_101', type: 'UDHAAR', amount: 620, note: 'Gobindobhog rice & mustard oil', date: '2026-11-19T11:20:00Z', confirmedBy: 'voice' }
    ]
  },

  // West: Gujarat (Gujarati)
  {
    id: 'cust_gu_01',
    name: 'Shah Bhai',
    phone: '+91 98250 87654',
    address: 'Manek Chowk, Ahmedabad',
    region: 'Gujarat',
    balance: 500,
    lastTransactionDate: '2026-11-18T15:30:00Z',
    transactions: [
      { id: 'tx_gu_101', type: 'UDHAAR', amount: 500, note: 'Basmati rice & tea', date: '2026-11-18T15:30:00Z', confirmedBy: 'voice' }
    ]
  },

  // South: Karnataka (Kannada)
  {
    id: 'cust_kn_01',
    name: 'Gowda Avare',
    phone: '+91 98450 67890',
    address: 'Gandhi Bazaar, Basavanagudi, Bengaluru',
    region: 'Karnataka',
    balance: 420,
    lastTransactionDate: '2026-11-19T16:00:00Z',
    transactions: [
      { id: 'tx_kn_101', type: 'UDHAAR', amount: 420, note: 'Ragi flour & filter coffee', date: '2026-11-19T16:00:00Z', confirmedBy: 'voice' }
    ]
  },

  // North: Punjab (Punjabi)
  {
    id: 'cust_pa_01',
    name: 'Harpreet Singh Ji',
    phone: '+91 98140 22334',
    address: 'Lawrence Road, Amritsar',
    region: 'Punjab',
    balance: 850,
    lastTransactionDate: '2026-11-18T20:00:00Z',
    transactions: [
      { id: 'tx_pa_101', type: 'UDHAAR', amount: 850, note: 'Desi Ghee & Makki flour', date: '2026-11-18T20:00:00Z', confirmedBy: 'voice' }
    ]
  }
];

/**
 * Regional Voice Scenarios for Instant Multi-Lingual Evaluation
 */
export const PAN_INDIA_PRESET_SCENARIOS = [
  // --- HINDI (हिन्दी) ---
  {
    id: 'scen_hi_01',
    lang: 'hi',
    title: 'Hindi: Simple Udhaar',
    transcript: 'Sharma ji, do sau pachas rupaye udhaar',
    badge: '₹250 Credit',
    tag: 'Hindi',
    description: 'Direct credit in spoken Hindi.'
  },
  {
    id: 'scen_hi_02',
    lang: 'hi',
    title: 'Hindi: Dedh Sau Jama',
    transcript: 'Ramesh ji ne dedh sau jama kiye',
    badge: '₹150 Payment',
    tag: 'Fractional',
    description: 'Colloquial Hindi multiplier "dedh sau" (150).'
  },
  {
    id: 'scen_hi_03',
    lang: 'hi',
    title: 'Hindi: Phonetic Collision',
    transcript: 'Rakesh ji teen sau baki likh do',
    badge: 'Collision Check',
    tag: 'Disambiguation',
    description: 'Disambiguates Ramesh Gupta vs Rakesh Verma.'
  },

  // --- TAMIL (தமிழ்) ---
  {
    id: 'scen_ta_01',
    lang: 'ta',
    title: 'Tamil: Kadan Entry',
    transcript: 'Kumar avargale, irunootri aimbathu roobai kadan',
    badge: '₹250 Kadan',
    tag: 'Tamil',
    description: 'Records 250 Roobai credit with "kadan" intent in Tamil.'
  },
  {
    id: 'scen_ta_02',
    lang: 'ta',
    title: 'Tamil: Murugan Varavu',
    transcript: 'Murugan anna, aiyanooru roobai varavu',
    badge: '₹500 Payment',
    tag: 'Tamil',
    description: 'Records 500 Roobai payment (varavu) in Tamil.'
  },
  {
    id: 'scen_ta_03',
    lang: 'ta',
    title: 'Tamil: Balance Inquiry',
    transcript: 'Murugan anna yevalavu baaki?',
    badge: 'Kanakku Check',
    tag: 'Inquiry',
    description: 'Audible balance check in Tamil.'
  },

  // --- TELUGU (తెలుగు) ---
  {
    id: 'scen_te_01',
    lang: 'te',
    title: 'Telugu: Appu Entry',
    transcript: 'Rao garu, rendu vandala yaabhai roopayalu baaki',
    badge: '₹250 Appu',
    tag: 'Telugu',
    description: 'Telugu credit entry with honorific "garu".'
  },
  {
    id: 'scen_te_02',
    lang: 'te',
    title: 'Telugu: Jama Payment',
    transcript: 'Venkat anna, aidhu vandalu jama chesaru',
    badge: '₹500 Jama',
    tag: 'Telugu',
    description: 'Records 500 rupees payment in Telugu.'
  },

  // --- MARATHI (मराठी) ---
  {
    id: 'scen_mr_01',
    lang: 'mr',
    title: 'Marathi: Adichshe Udhari',
    transcript: 'Patil kaka, adichshe rupaye udhari',
    badge: '₹250 Udhari',
    tag: 'Marathi',
    description: 'Colloquial Marathi fraction "adichshe" (250).'
  },
  {
    id: 'scen_mr_02',
    lang: 'mr',
    title: 'Marathi: Dhedshe Jama',
    transcript: 'Deshmukh bhau, dhedshe rupaye jama zale',
    badge: '₹150 Jama',
    tag: 'Marathi',
    description: 'Colloquial Marathi fraction "dhedshe" (150).'
  },

  // --- BENGALI (বাংলা) ---
  {
    id: 'scen_bn_01',
    lang: 'bn',
    title: 'Bengali: Duisho Ponchash',
    transcript: 'Mukherjee babu, duisho ponchash taka baaki',
    badge: '₹250 Taka',
    tag: 'Bengali',
    description: 'Bengali credit transaction with "taka" currency.'
  },

  // --- GUJARATI (ગુજરાતી) ---
  {
    id: 'scen_gu_01',
    lang: 'gu',
    title: 'Gujarati: Adi-so Udhar',
    transcript: 'Shah bhai, adi-so rupiya udhar',
    badge: '₹250 Udhar',
    tag: 'Gujarati',
    description: 'Colloquial Gujarati "adi-so" (250) credit.'
  },

  // --- KANNADA (ಕನ್ನಡ) ---
  {
    id: 'scen_kn_01',
    lang: 'kn',
    title: 'Kannada: Saala Entry',
    transcript: 'Gowda avare, innoora aivathu roopayi saala',
    badge: '₹250 Saala',
    tag: 'Kannada',
    description: 'Kannada credit entry with "avare" and "saala".'
  },

  // --- PUNJABI (ਪੰਜਾਬੀ) ---
  {
    id: 'scen_pa_01',
    lang: 'pa',
    title: 'Punjabi: Do Sau Panjah',
    transcript: 'Harpreet Singh ji, do sau panjah rupaye udhaar',
    badge: '₹250 Udhaar',
    tag: 'Punjabi',
    description: 'Spoken Punjabi credit transaction.'
  },

  // --- ENGLISH / HINGLISH ---
  {
    id: 'scen_en_01',
    lang: 'en',
    title: 'English: Four Hundred Fifty',
    transcript: 'Sharma ji, four hundred fifty rupees credit',
    badge: '₹450 Credit',
    tag: 'English',
    description: 'Pan-India code-switched English credit.'
  }
];

export const KIRANA_PRESET_SCENARIOS = PAN_INDIA_PRESET_SCENARIOS;
