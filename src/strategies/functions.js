const colorRegex = /((rgb|hsl|lch|oklch)a?\(\s*[\d]*\.?[\d]+%?\s*(?<commaOrSpace>\s|,)\s*[\d]*\.?[\d]+%?\s*\k<commaOrSpace>\s*[\d]*\.?[\d]+%?(\s*(\k<commaOrSpace>|\/)\s*[\d]*\.?[\d]+%?)?\s*\))/gi;
const cssVarRegex = /(--[\w-]+-(rgb|hsl|lch|oklch)):\s*([\d]*\.?[\d]+\s+[\d]*\.?[\d]+\s+[\d]*\.?[\d]+);/gi;
const allowedColorFunctions = ['rgb', 'hsl', 'lch', 'oklch'];
const rgbFunctionRegex = /^(rgba?\(\s*)([\d.]+%?)(\s*[,\s]\s*)([\d.]+%?)(\s*[,\s]\s*)([\d.]+%?)(.*)$/i;

export async function findColorFunctionsInText(text, config = {}) {
  const useBGR = config.useBGR || false;

  const colorMatches = [...text.matchAll(colorRegex)];
  const cssVarMatches = [...text.matchAll(cssVarRegex)];

  return [...colorMatches, ...cssVarMatches].map(match => createColorFunctionObject(match, useBGR));
}

function createColorFunctionObject(match, useBGR = false) {
  const start = match.index;
  const end = start + match[0].length;
  let color = match[0];

  const cssVarMatchArray = Array.from(color.matchAll(cssVarRegex));

  if (cssVarMatchArray.length > 0) {
    const cssVarMatch = cssVarMatchArray[0];
    const colorFunction = cssVarMatch[2];
    const colorValues = cssVarMatch[3];

    if (allowedColorFunctions.includes(colorFunction)) {
      color = `${colorFunction}(${colorValues})`;
    }
  }

  if (useBGR) {
    color = swapRgbFunctionChannels(color);
  }

  return { start, end, color };
}

// In BGR mode the channels of an rgb()/rgba() value are written blue, green,
// red, so the outer two have to be swapped back. Everything around them
// (separators, alpha, whitespace) is kept verbatim, which keeps the legacy
// comma syntax and the space-and-slash syntax valid. Non rgb() functions
// (hsl, lch, oklch) are not channel ordered and are left alone.
function swapRgbFunctionChannels(color) {
  const match = rgbFunctionRegex.exec(color);

  if (!match) {
    return color;
  }

  const [, prefix, red, firstSeparator, green, secondSeparator, blue, rest] = match;

  return prefix + blue + firstSeparator + green + secondSeparator + red + rest;
}

export function sortStringsInDescendingOrder(strings) {
  return strings.sort((a, b) => b.localeCompare(a));
}
