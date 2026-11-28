import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isValidUpiVpa, buildUpiLink } from '../src/utils/upi.js';
import {
  buildBackupPayload,
  validateBackupPayload,
  normalizeMigratedData,
} from '../src/storage/db.js';
import {
  applyTransactionToCustomers,
  revertTransactionFromCustomers,
} from '../src/hooks/ledgerReducers.js';
import { getLexicon, SUPPORTED_LANGUAGES } from '../src/engine/i18n.js';

describe('UPI utility', () => {
  it('validates standard UPI VPAs', () => {
    assert.equal(isValidUpiVpa('guptakirana@okicici'), true);
    assert.equal(isValidUpiVpa('shop.123@ybl'), true);
    assert.equal(isValidUpiVpa('invalid-vpa'), false);
    assert.equal(isValidUpiVpa('bad@123'), false);
    assert.equal(isValidUpiVpa(''), false);
  });

  it('builds a valid upi://pay URI with INR currency', () => {
    const uri = buildUpiLink({
      vpa: 'guptakirana@okicici',
      storeName: 'Gupta Kirana',
      amount: 500,
      note: 'Udhaar Khata',
    });
    assert.ok(uri.startsWith('upi://pay?'));
    const parsed = new URL(uri);
    assert.equal(parsed.searchParams.get('pa'), 'guptakirana@okicici');
    assert.equal(parsed.searchParams.get('pn'), 'Gupta Kirana');
    assert.equal(parsed.searchParams.get('am'), '500.00');
    assert.equal(parsed.searchParams.get('cu'), 'INR');
  });

  it('returns null when VPA is invalid or amount <= 0', () => {
    assert.equal(buildUpiLink({ vpa: '', storeName: 'Shop', amount: 100 }), null);
    assert.equal(buildUpiLink({ vpa: 'shop@upi', storeName: 'Shop', amount: 0 }), null);
    assert.equal(buildUpiLink({ vpa: 'shop@upi', storeName: 'Shop', amount: -50 }), null);
  });
});

describe('Storage backup & migration helpers', () => {
  it('builds and validates a well-formed backup payload', () => {
    const payload = buildBackupPayload({
      customers: [{ id: 'c1', name: 'Sharma ji', balance: 250, transactions: [] }],
      todayTransactions: [{ id: 'tx_1', customerName: 'Sharma ji', type: 'UDHAAR', amount: 250 }],
      profile: { storeName: 'Gupta Kirana', phone: '', upiVpa: 'gupta@upi' },
      lang: 'hi',
    });
    assert.equal(payload.version, 1);
    assert.ok(payload.exportedAt);
    assert.equal(validateBackupPayload(payload).ok, true);
  });

  it('rejects corrupt or missing backup payloads', () => {
    assert.equal(validateBackupPayload(null).ok, false);
    assert.equal(validateBackupPayload({ customers: 'not-array' }).ok, false);
    assert.equal(validateBackupPayload({ customers: [{ name: 'No ID' }] }).ok, false);
    assert.equal(validateBackupPayload({ customers: [{ id: 'c1', name: 'Bad', balance: 'NaN' }] }).ok, false);
  });

  it('normalizes legacy localStorage strings into structured data', () => {
    const res = normalizeMigratedData({
      rawCustomers: JSON.stringify([{ id: 'c1', name: 'Verma ji', balance: 100 }]),
      rawTodayTx: 'corrupt-json',
      rawLang: 'ta',
      rawProfile: null,
    });
    assert.equal(res.customers.length, 1);
    assert.deepEqual(res.todayTransactions, []);
    assert.equal(res.lang, 'ta');
    assert.equal(res.profile.storeName, 'Gupta Kirana & General Store');
  });
});

describe('Ledger transaction & undo purity', () => {
  it('applies and cleanly reverts a transaction with unified txId', () => {
    const initial = [
      { id: 'c1', name: 'Sharma ji', balance: 100, transactions: [] },
    ];
    const tx = {
      id: 'tx_123',
      customerId: 'c1',
      customerName: 'Sharma ji',
      type: 'UDHAAR',
      amount: 250,
      note: 'Sugar',
      timestamp: '2026-11-28T10:00:00.000Z',
      confirmedBy: 'voice',
    };
    const afterSave = applyTransactionToCustomers(initial, tx);
    assert.equal(afterSave[0].balance, 350);
    assert.equal(afterSave[0].transactions.length, 1);
    assert.equal(afterSave[0].transactions[0].id, 'tx_123');

    const afterUndo = revertTransactionFromCustomers(afterSave, tx);
    assert.equal(afterUndo[0].balance, 100);
    assert.equal(afterUndo[0].transactions.length, 0);
  });

  it('handles JAMA payment clamping at 0, revert, and new customer creation', () => {
    const initial = [{ id: 'c1', name: 'Verma ji', balance: 200, transactions: [] }];
    const jamaTx = {
      id: 'tx_jama_1',
      customerId: 'c1',
      customerName: 'Verma ji',
      type: 'JAMA',
      amount: 350,
      note: 'UPI Payment',
      timestamp: '2026-11-28T11:00:00.000Z',
      confirmedBy: 'upi_slip',
    };
    const afterJama = applyTransactionToCustomers(initial, jamaTx);
    assert.equal(afterJama[0].balance, 0);

    const afterUndoJama = revertTransactionFromCustomers(afterJama, jamaTx);
    assert.equal(afterUndoJama[0].balance, 350);

    const afterNewCust = applyTransactionToCustomers(initial, {
      id: 'tx_new_1',
      customerName: 'Neha Sharma',
      type: 'UDHAAR',
      amount: 120,
      note: 'Milk',
      timestamp: '2026-11-28T11:05:00.000Z',
      confirmedBy: 'quick-keypad',
    });
    assert.equal(afterNewCust.length, 2);
    assert.equal(afterNewCust[0].name, 'Neha Sharma');
    assert.equal(afterNewCust[0].balance, 120);
  });

  it('rejects non-array todayTransactions in backup validation', () => {
    const res = validateBackupPayload({
      customers: [{ id: 'c1', name: 'Sharma ji', balance: 100 }],
      todayTransactions: 'bad',
    });
    assert.equal(res.ok, false);
  });
});

describe('Multilingual WhatsApp templates', () => {
  it('renders non-empty WhatsApp slip templates for all 9 languages', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      const lex = getLexicon(lang.id);
      const text = lex.whatsAppTemplate('Gupta Kirana', 'Sharma ji', 500, '28 Nov 2026');
      assert.ok(text.includes('Sharma ji'));
      assert.ok(text.includes('500'));
    }
  });
});
