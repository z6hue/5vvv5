/**
 * Resolve a hex color string to a number.
 */
function resolveColor(color) {
  if (!color) return 0x5865f2;
  if (typeof color === 'number') return color;

  let hex = color.replace('#', '').trim();
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }

  const num = parseInt(hex, 16);
  return isNaN(num) ? 0x5865f2 : num;
}

module.exports = { resolveColor };
