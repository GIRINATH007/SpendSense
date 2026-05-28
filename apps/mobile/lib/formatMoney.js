/** Format amounts in Indian Rupees (₹) */
export function formatMoney(val, { decimals = 0 } = {}) {
  if (val === null || val === undefined) return '₹0';
  const amount = Math.abs(Number(val) || 0);
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatMoneySigned(val, { decimals = 2, isIncome } = {}) {
  const prefix = isIncome ? '+' : '-';
  return `${prefix}${formatMoney(val, { decimals })}`;
}
