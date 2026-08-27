import Color from 'color';
import { vclValueToHex } from '../lib/vcl-color';

// TColor type casts as they are written in Delphi / C++Builder sources:
// TColor($00BBGGRR), TColor(0x00BBGGRR), TColor(16711680), TColor(-16777201)
const tcolorRegex = /\bTColor\s*\(\s*(\$[0-9a-f]+|0x[0-9a-f]+|-?\d+)\s*\)/gi;

/**
 * @export
 * @param {string} text
 * @returns {{
 *  start: number,
 *  end: number,
 *  color: string
 * }}
 */
export async function findTColor(text) {
  let match = tcolorRegex.exec(text);
  let result = [];

  while (match !== null) {
    const start = match.index;
    const end = tcolorRegex.lastIndex;
    const hex = vclValueToHex(parseVclLiteral(match[1]));

    // null means the value is not a literal color (a palette or system color),
    // so there is nothing meaningful to highlight
    if (hex !== null) {
      result.push({
        start,
        end,
        color: Color(hex).rgb().string(),
      });
    }

    match = tcolorRegex.exec(text);
  }

  return result;
}

function parseVclLiteral(literal) {
  if (literal.startsWith('$')) {
    return parseInt(literal.substring(1), 16);
  }

  if (/^0x/i.test(literal)) {
    return parseInt(literal.substring(2), 16);
  }

  return parseInt(literal, 10);
}
