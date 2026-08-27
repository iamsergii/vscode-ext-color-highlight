const hexShorthand = /^#([a-f\d])([a-f\d])([a-f\d])([a-f\d])?$/i;

/**
 * Expands #RGB / #RGBA shorthand into #RRGGBB / #RRGGBBAA.
 *
 * @param {string} hex
 * @returns {string}
 */
function expandShorthandHex(hex) {
  const match = hexShorthand.exec(hex);

  if (!match) {
    return hex;
  }

  const [, r, g, b, a] = match;

  return '#' + r + r + g + g + b + b + (a ? a + a : '');
}

/**
 * Swaps the red and blue channels of a hex color, keeping any trailing alpha
 * byte where it is. Shorthand notations are expanded first so that #F00 swaps
 * the same way #FF0000 does.
 *
 * @export
 * @param {string} hex
 * @returns {string}
 */
export function swapRedAndBlue(hex) {
  const expanded = expandShorthandHex(hex);

  if (expanded.length < 7) {
    return expanded;
  }

  const r = expanded.substring(1, 3);
  const g = expanded.substring(3, 5);
  const b = expanded.substring(5, 7);

  return '#' + b + g + r + expanded.substring(7);
}

/**
 * Converts a VCL (Delphi / C++Builder) color value to a #RRGGBB string.
 *
 * A TColor is a 32 bit value whose high byte says how the low three bytes
 * should be read, and whose low three bytes are ordered blue, green, red:
 *
 *   $00BBGGRR  a literal color
 *   $01xxxxxx  palette relative
 *   $02xxxxxx  palette index
 *   $80xxxxxx  system color index (clBtnFace, clWindow, ...)
 *   $FFxxxxxx  system color index, as produced by the negative cl* constants
 *
 * Only literal colors have a fixed RGB value, so anything with a non-zero high
 * byte returns null and is left un-highlighted rather than rendered as the
 * meaningless color its low bytes happen to spell.
 *
 * @export
 * @param {number} value signed or unsigned 32 bit TColor value
 * @returns {string|null}
 */
export function vclValueToHex(value) {
  if (!Number.isFinite(value)) {
    return null;
  }

  // The negative cl* constants are two's complement, so shift them back into
  // the unsigned range before looking at the high byte.
  const unsigned = value >>> 0;

  if (unsigned > 0x00ffffff) {
    return null;
  }

  const red = unsigned & 0xff;
  const green = (unsigned >>> 8) & 0xff;
  const blue = (unsigned >>> 16) & 0xff;

  return '#' + toHexByte(red) + toHexByte(green) + toHexByte(blue);
}

function toHexByte(value) {
  return value.toString(16).padStart(2, '0');
}
