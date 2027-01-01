/** A number with a real minus sign, and with a plus where gains and losses stand side by side. */
export function formatPoints(value: number, showPlus = false): string {
  if (value < 0) return `−${-value}`;
  return showPlus && value > 0 ? `+${value}` : String(value);
}
