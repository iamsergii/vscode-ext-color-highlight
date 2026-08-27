import Color from 'color';

// Using [^\S\n] to avoid matching colors between lines. Using (?:;| |$) to avoid double matching with rgb() function
const colorRgb = /([.\d]{1,5})[^\S\n]*(?<commaOrSpace>[^\S\n]|,)[^\S\n]*([.\d]{1,5})[^\S\n]*\k<commaOrSpace>[^\S\n]*([.\d]{1,5})(?:;| |$)/g;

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
export async function findRgbNoFn(text, config = {}) {
  const useBGR = config.useBGR || false;

  let match = colorRgb.exec(text);
  let result = [];

  while (match !== null) {
    const [matchedColor, red, , green, blue] = match;
    const start = match.index + (match[0].length - matchedColor.length);
    const end = colorRgb.lastIndex;

    try {
      // If BGR is enabled, swap red and blue
      const r = useBGR ? parseInt(blue) : parseInt(red);
      const g = parseInt(green);
      const b = useBGR ? parseInt(red) : parseInt(blue);

      const color = Color.rgb(r, g, b).string();

      result.push({
        start,
        end,
        color
      });
    } catch (e) {
      console.error(e);
    }

    match = colorRgb.exec(text);
  }

  return result;
}
