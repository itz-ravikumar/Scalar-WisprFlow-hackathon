/**
 * Comprehensive Pan-India Multilingual Test Suite for Bol-Khata
 * Tests spoken number parsing, intent classification, and read-back generation
 * across 8 major Indian languages + English.
 */

import { parseIndicSpokenAmount, numberToRegionalSpoken } from '../src/engine/indicNumberParser.js';
import { parseSpokenTransaction, classifyIntent, INTENTS } from '../src/engine/intentExtractor.js';
import { getLexicon, SUPPORTED_LANGUAGES } from '../src/engine/i18n.js';
import { INITIAL_CUSTOMERS } from '../src/data/mockCustomers.js';

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failed++;
  }
}

console.log('=== 1. Testing Multilingual Spoken Number Parser ===');

// Hindi
assert(parseIndicSpokenAmount('dedh sau') === 150, 'Hindi: "dedh sau" -> 150');
assert(parseIndicSpokenAmount('dhai sau') === 250, 'Hindi: "dhai sau" -> 250');
assert(parseIndicSpokenAmount('paune teen sau') === 275, 'Hindi: "paune teen sau" -> 275');

// Marathi
assert(parseIndicSpokenAmount('dhedshe') === 150, 'Marathi: "dhedshe" -> 150');
assert(parseIndicSpokenAmount('adichshe') === 250, 'Marathi: "adichshe" -> 250');

// Gujarati
assert(parseIndicSpokenAmount('dodi-so') === 150, 'Gujarati: "dodi-so" -> 150');
assert(parseIndicSpokenAmount('adi-so') === 250, 'Gujarati: "adi-so" -> 250');

// Bengali
assert(parseIndicSpokenAmount('dedh-sho') === 150, 'Bengali: "dedh-sho" -> 150');
assert(parseIndicSpokenAmount('duisho ponchash') === 250, 'Bengali: "duisho ponchash" -> 250');

// Tamil
assert(parseIndicSpokenAmount('irunootri aimbathu') === 250, 'Tamil: "irunootri aimbathu" -> 250');
assert(parseIndicSpokenAmount('aiyanooru') === 500, 'Tamil: "aiyanooru" -> 500');

// Telugu
assert(parseIndicSpokenAmount('rendu vandala yaabhai') === 250, 'Telugu: "rendu vandala yaabhai" -> 250');

// Direct digits with regional currency words
assert(parseIndicSpokenAmount('250 roobai') === 250, 'Tamil currency: "250 roobai" -> 250');
assert(parseIndicSpokenAmount('500 roopayalu') === 500, 'Telugu currency: "500 roopayalu" -> 500');
assert(parseIndicSpokenAmount('350 taka') === 350, 'Bengali currency: "350 taka" -> 350');
assert(parseIndicSpokenAmount('600 rupiya') === 600, 'Gujarati currency: "600 rupiya" -> 600');

console.log('\n=== 2. Testing Regional Credit & Payment Intent Extraction ===');

// Tamil Credit ("kadan") & Payment ("varavu")
assert(classifyIntent('Kumar avargale, 250 kadan', 'ta') === INTENTS.RECORD_UDHAAR, 'Tamil: "kadan" classified as Credit');
assert(classifyIntent('Murugan anna, 500 varavu', 'ta') === INTENTS.RECORD_JAMA, 'Tamil: "varavu" classified as Payment');

// Telugu Credit ("appu") & Payment ("jama")
assert(classifyIntent('Rao garu, 250 appu', 'te') === INTENTS.RECORD_UDHAAR, 'Telugu: "appu" classified as Credit');
assert(classifyIntent('Venkat anna, 500 jama', 'te') === INTENTS.RECORD_JAMA, 'Telugu: "jama" classified as Payment');

// Marathi Credit ("udhari")
assert(classifyIntent('Patil kaka, adichshe udhari', 'mr') === INTENTS.RECORD_UDHAAR, 'Marathi: "udhari" classified as Credit');

// Kannada Credit ("saala")
assert(classifyIntent('Gowda avare, 250 saala', 'kn') === INTENTS.RECORD_UDHAAR, 'Kannada: "saala" classified as Credit');

console.log('\n=== 3. Testing Regional Affirmation Confirmations ===');
assert(classifyIntent('haan', 'hi') === INTENTS.CONFIRMATION_YES, 'Hindi: "haan" -> YES');
assert(classifyIntent('aama', 'ta') === INTENTS.CONFIRMATION_YES, 'Tamil: "aama" -> YES');
assert(classifyIntent('avunu', 'te') === INTENTS.CONFIRMATION_YES, 'Telugu: "avunu" -> YES');
assert(classifyIntent('thik ache', 'bn') === INTENTS.CONFIRMATION_YES, 'Bengali: "thik ache" -> YES');
assert(classifyIntent('ho', 'mr') === INTENTS.CONFIRMATION_YES, 'Marathi: "ho" -> YES');
assert(classifyIntent('haudu', 'kn') === INTENTS.CONFIRMATION_YES, 'Kannada: "haudu" -> YES');
assert(classifyIntent('haanji', 'pa') === INTENTS.CONFIRMATION_YES, 'Punjabi: "haanji" -> YES');

console.log('\n=== 4. Testing End-to-End Regional Spoken Read-Back Generation ===');

// Tamil
const txTa = parseSpokenTransaction('Kumar avargale, irunootri aimbathu roobai kadan', INITIAL_CUSTOMERS, 'ta');
assert(txTa.status === 'CONFIRMATION_PENDING', 'Tamil Tx parsed successfully');
assert(txTa.readBackText.includes('Kumar') && txTa.readBackText.includes('kadan') && txTa.readBackText.includes('Sariya'), 'Tamil read-back formulated');

// Telugu
const txTe = parseSpokenTransaction('Rao garu, rendu vandala yaabhai roopayalu baaki', INITIAL_CUSTOMERS, 'te');
assert(txTe.status === 'CONFIRMATION_PENDING', 'Telugu Tx parsed successfully');
assert(txTe.readBackText.includes('Rao') && txTe.readBackText.includes('Sarenena'), 'Telugu read-back formulated');

// Marathi
const txMr = parseSpokenTransaction('Patil kaka, adichshe rupaye udhari', INITIAL_CUSTOMERS, 'mr');
assert(txMr.status === 'CONFIRMATION_PENDING', 'Marathi Tx parsed successfully');
assert(txMr.readBackText.includes('Patil') && txMr.readBackText.includes('Barobar aahe ka'), 'Marathi read-back formulated');

// Bengali
const txBn = parseSpokenTransaction('Mukherjee babu, duisho ponchash taka baaki', INITIAL_CUSTOMERS, 'bn');
assert(txBn.status === 'CONFIRMATION_PENDING', 'Bengali Tx parsed successfully');
assert(txBn.readBackText.includes('Mukherjee') && txBn.readBackText.includes('taka') && txBn.readBackText.includes('Thik ache'), 'Bengali read-back formulated');

console.log(`\n======================================================`);
console.log(`PAN-INDIA TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log(`======================================================\n`);

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
