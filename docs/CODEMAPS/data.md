# Data & Storage Codemap

## IndexedDB (`bolKhataDB`, v1 — `src/storage/db.js`)
- **`customers`** (`keyPath: 'id'`): `{ id, name, phone, address, balance, isNew, lastTransactionDate, transactions[] }`
- **`transactions`** (`keyPath: 'id'`): `{ id, customerId, customerName, type: 'UDHAAR'|'JAMA', amount, note, timestamp, confirmedBy }`
- **`settings`** (`keyPath: 'key'`):
  - `lang`: `'hi'|'ta'|'te'|'bn'|'mr'|'gu'|'kn'|'pa'|'en'`
  - `profile`: `{ storeName, phone, upiVpa }`
  - `migratedFromLocalStorage`: `boolean`

## Migration & Backup
- **One-Time Migration**: Reads legacy `bol_khata_customers`, `bol_khata_today_tx`, `bol_khata_lang`, `bol_khata_profile` via `normalizeMigratedData()`.
- **Backup Schema (v1)**: `{ version: 1, app: 'bol-khata', exportedAt, data: { customers, todayTransactions, profile, lang } }` validated by `validateBackupPayload()`.
