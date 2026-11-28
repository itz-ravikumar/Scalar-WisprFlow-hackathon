/**
 * Pure reducer helpers for customer ledger transactions and undo.
 */
export function applyTransactionToCustomers(prevCustomers, normalizedTx) {
  const existing = prevCustomers.find(
    (c) =>
      c.id === normalizedTx.customerId ||
      c.name.toLowerCase() === normalizedTx.customerName.toLowerCase()
  );

  const newTxItem = {
    id: normalizedTx.id,
    type: normalizedTx.type,
    amount: normalizedTx.amount,
    note: normalizedTx.note,
    date: normalizedTx.timestamp,
    confirmedBy: normalizedTx.confirmedBy,
  };

  if (existing) {
    const delta = normalizedTx.type === 'UDHAAR' ? normalizedTx.amount : -normalizedTx.amount;
    const newBalance = Math.max(0, existing.balance + delta);
    return prevCustomers.map((c) =>
      c.id === existing.id
        ? {
            ...c,
            balance: newBalance,
            lastTransactionDate: normalizedTx.timestamp,
            transactions: [...(c.transactions || []), newTxItem],
          }
        : c
    );
  }

  const newCust = {
    id: 'cust_' + Date.now(),
    name: normalizedTx.customerName,
    phone: '+91 98000 00000',
    address: 'Neighbourhood Resident',
    balance: normalizedTx.type === 'UDHAAR' ? normalizedTx.amount : 0,
    isNew: true,
    lastTransactionDate: normalizedTx.timestamp,
    transactions: [newTxItem],
  };
  return [newCust, ...prevCustomers];
}

export function revertTransactionFromCustomers(prevCustomers, lastTx) {
  return prevCustomers.map((c) => {
    if (
      c.id === lastTx.customerId ||
      c.name.toLowerCase() === lastTx.customerName.toLowerCase()
    ) {
      const delta = lastTx.type === 'UDHAAR' ? -lastTx.amount : lastTx.amount;
      return {
        ...c,
        balance: Math.max(0, c.balance + delta),
        transactions: (c.transactions || []).filter((t) => t.id !== lastTx.id),
      };
    }
    return c;
  });
}
