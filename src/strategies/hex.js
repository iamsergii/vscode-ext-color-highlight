import Color from 'color';
import { swapRedAndBlue, vclValueToHex } from '../lib/vcl-color';

const colorHex =
  /.?((?:\#|\b0x)([a-f0-9]{6}([a-f0-9]{2})?|[a-f0-9]{3}([a-f0-9]{1})?))\b/gi;

/**
 * @export
 * @param {string} text
 * @param {object} config
 * @returns {{
 *  start: number,
 *  end: number,
 *  color: string
 * }}
 */
function findHex(text, config = {}) {
  const useARGB = config.useARGB || false;
  const useBGR = config.useBGR || false;
  const useVCL = config.useVCL || false;

  let match = colorHex.exec(text);
  let result = [];

  while (match !== null) {
    const firstChar = match[0][0];
    const matchedColor = match[1];
    const start = match.index + (match[0].length - matchedColor.length);
    const end = colorHex.lastIndex;
    const digits = match[2];
    let matchedHex = '#' + digits;

    // Check the symbol before the color match, and try to avoid coloring in the
    // contexts that are not relevant
    // https://github.com/sergiirocks/vscode-ext-color-highlight/issues/25
    if (firstChar.length && /\w/.test(firstChar)) {
      match = colorHex.exec(text);
      continue;
    }

    // A VCL value is a 32 bit number whose low three bytes are BGR. `0x` and
    // `$` literals are read that way throughout, but a `#` literal only when
    // all four bytes are spelled out, so CSS `#RRGGBB` keeps its usual meaning.
    const isVclValue =
      useVCL && (/^0x/i.test(matchedColor) || digits.length >= 8);

    try {
      let color;

      if (isVclValue) {
        const vclHex = vclValueToHex(parseInt(digits, 16));

        // Palette and system colors have no literal RGB value
        if (vclHex === null) {
          match = colorHex.exec(text);
          continue;
        }

        color = Color(vclHex).rgb().string();
      } else if (useARGB == true) {
        let alphaInt = 1;
        if (digits.length == 8) {
          alphaInt =
            Math.round((parseInt(digits.substring(0, 2), 16) * 100) / 255) /
            100; // Get first 2 characters, convert to decimal
          matchedHex = '#' + digits.substring(2);
        }

        if (useBGR) {
          matchedHex = swapRedAndBlue(matchedHex);
        }

        color = Color(matchedHex).alpha(alphaInt).rgb().string();
      } else {
        if (useBGR) {
          matchedHex = swapRedAndBlue(matchedHex);
        }

        color = Color(matchedHex).rgb().string();
      }

      result.push({
        start,
        end,
        color,
      });
    } catch (e) {}

    match = colorHex.exec(text);
  }

  return result;
}

/**
 * @export
 * @param {string} text
 * @param {object} config
 * @returns {{
 *  start: number,
 *  end: number,
 *  color: string
 * }}
 */
export async function findHexARGB(text, config = {}) {
  return findHex(text, { ...config, useARGB: true });
}

/**
 * @export
 * @param {string} text
 * @param {object} config
 * @returns {{
 *  start: number,
 *  end: number,
 *  color: string
 * }}
 */
export async function findHexRGBA(text, config = {}) {
  return findHex(text, { ...config, useARGB: false });
}
