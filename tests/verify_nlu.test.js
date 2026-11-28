/**
 * Unit & Integration Test Suite for Bol-Khata Voice NLU Engine
 * Tests Indic number parsing, phonetic collision detection, and conversational state handling.
 */

import { parseIndicSpokenAmount, numberToHindiSpoken } from '../src/engine/indicNumberParser.js';
import { matchCustomerWithAmbiguityCheck, cleanCustomerName, indicPhoneticCode } from '../src/engine/phoneticMatcher.js';
import { parseSpokenTransaction, INTENTS } from '../src/engine/intentExtractor.js';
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

console.log('--- 1. Testing Indic Spoken Number Parser ---');
assert(parseIndicSpokenAmount('250 rupaye') === 250, 'Direct digits "250 rupaye" -> 250');
assert(parseIndicSpokenAmount('dedh sau') === 150, 'Colloquial "dedh sau" -> 150');
assert(parseIndicSpokenAmount('dhai sau') === 250, 'Colloquial "dhai sau" -> 250');
assert(parseIndicSpokenAmount('paune teen sau') === 275, 'Quarter fraction "paune teen sau" -> 275');
assert(parseIndicSpokenAmount('sawa sau') === 125, 'Quarter fraction "sawa sau" -> 125');
assert(parseIndicSpokenAmount('sawa do sau') === 225, 'Quarter fraction "sawa do sau" -> 225');
assert(parseIndicSpokenAmount('dhai hazaar') === 2500, 'Multiplier "dhai hazaar" -> 2500');
assert(parseIndicSpokenAmount('do sau pachas') === 250, 'Composite Hindi words "do sau pachas" -> 250');
assert(parseIndicSpokenAmount('four hundred fifty') === 450, 'English words "four hundred fifty" -> 450');
assert(parseIndicSpokenAmount('ek hazaar paanch sau') === 1500, 'Composite words "ek hazaar paanch sau" -> 1500');

console.log('\n--- 2. Testing Hindi Spoken Read-Back Generation ---');
assert(numberToHindiSpoken(250).includes('dhai sau') || numberToHindiSpoken(250).includes('pachas'), '250 spoken readback formulated');
assert(numberToHindiSpoken(150).includes('dedh sau'), '150 spoken readback formulated as dedh sau');

console.log('\n--- 3. Testing Indian Name Phonetics & Ambiguity Engine ---');
assert(cleanCustomerName('Sharma ji') === 'sharma', 'Clean honorific "Sharma ji" -> "sharma"');
assert(cleanCustomerName('Ramesh bhai') === 'ramesh', 'Clean honorific "Ramesh bhai" -> "ramesh"');
assert(cleanCustomerName('Anita aunty') === 'anita', 'Clean honorific "Anita aunty" -> "anita"');

// Test Phonetic collision between Ramesh and Rakesh
const collisionCheck = matchCustomerWithAmbiguityCheck('Rakesh', INITIAL_CUSTOMERS);
assert(collisionCheck.isAmbiguous === true, 'Phonetic collision detected for "Rakesh" (Rakesh Verma vs Ramesh Gupta)');
assert(collisionCheck.clarificationPrompt.includes('Rakesh') && collisionCheck.clarificationPrompt.includes('Ramesh'), 'Clarification prompt formulated for ambiguous candidates');

// Test Confident single match for Sharma ji
const sharmaMatch = matchCustomerWithAmbiguityCheck('Sharma ji', INITIAL_CUSTOMERS);
assert(sharmaMatch.isAmbiguous === false, 'No ambiguity for distinct name "Sharma ji"');
assert(sharmaMatch.match.name === 'Sharma ji', 'Correctly resolved customer Sharma ji');

console.log('\n--- 4. Testing End-to-End Spoken Transaction Pipeline ---');

// Test Udhaar Recording
const tx1 = parseSpokenTransaction('Sharma ji, do sau pachas rupaye udhaar', INITIAL_CUSTOMERS);
assert(tx1.status === 'CONFIRMATION_PENDING', 'Tx1 successfully extracted pending confirmation');
assert(tx1.amount === 250, 'Tx1 amount extracted as 250');
assert(tx1.isUdhaar === true, 'Tx1 detected as Udhaar');
assert(tx1.readBackText.includes('Sharma ji') && tx1.readBackText.includes('udhaar'), 'Tx1 read-back contains customer name and udhaar');

// Test Jama Recording
const tx2 = parseSpokenTransaction('Ramesh ji ne dedh sau jama kiye', INITIAL_CUSTOMERS);
assert(tx2.status === 'CONFIRMATION_PENDING' || tx2.status === 'AMBIGUOUS_NAME', 'Tx2 processed');
if (tx2.amount) assert(tx2.amount === 150, 'Tx2 parsed dedh sau as 150');

// Test Balance Check
const tx3 = parseSpokenTransaction('Verma ji ka kitna baaki hai?', INITIAL_CUSTOMERS);
assert(tx3.status === 'BALANCE_RESULT', 'Tx3 detected as balance check');
assert(tx3.customer.name.includes('Verma'), 'Tx3 resolved Verma ji');

// Test Missing Amount Clarification
const tx4 = parseSpokenTransaction('Gupta ji ka udhaar likho', INITIAL_CUSTOMERS);
assert(tx4.status === 'CLARIFICATION_REQUIRED', 'Tx4 triggers clarification when amount is missing');
assert(tx4.missing === 'AMOUNT', 'Tx4 identifies missing parameter is AMOUNT');

// Test Voice Undo
const tx5 = parseSpokenTransaction('Arre galti se ho gaya, cancel karo', INITIAL_CUSTOMERS);
assert(tx5.status === 'READY_TO_UNDO', 'Tx5 triggers UNDO intent');

console.log(`\n========================================`);
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log(`========================================\n`);

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
