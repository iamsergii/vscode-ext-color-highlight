const assert = require('assert');
const { findHexARGB, findHexRGBA } = require('../../src/strategies/hex');
const { findTColor } = require('../../src/strategies/tcolor');
const { findColorFunctionsInText } = require('../../src/strategies/functions');
const { findRgbNoFn } = require('../../src/strategies/rgbWithoutFunction');

const BGR = { useBGR: true };
const VCL = { useVCL: true };

/** The colors a strategy found, in document order. */
async function colors(strategy, text, config) {
  const found = await strategy(text, config);

  return found.map(({ color }) => color);
}

/** The single color a strategy found, asserting there was exactly one. */
async function color(strategy, text, config) {
  const found = await colors(strategy, text, config);

  assert.strictEqual(found.length, 1, `expected one match in ${JSON.stringify(text)}, got ${found.length}`);

  return found[0];
}

/** Alpha carries floating point noise, so compare it separately. */
function rgbaParts(value) {
  const [red, green, blue, alpha] = value.match(/[\d.]+/g).map(Number);

  return { red, green, blue, alpha: Math.round(alpha * 100) / 100 };
}

describe('useBGR', () => {
  describe('hex values', () => {
    it('swaps red and blue', async () => {
      assert.strictEqual(await color(findHexRGBA, 'x #FF0000', BGR), 'rgb(0, 0, 255)');
      assert.strictEqual(await color(findHexRGBA, 'x #0000FF', BGR), 'rgb(255, 0, 0)');
    });

    it('leaves green alone', async () => {
      assert.strictEqual(await color(findHexRGBA, 'x #00FF00', BGR), 'rgb(0, 255, 0)');
    });

    it('swaps shorthand too', async () => {
      assert.strictEqual(await color(findHexRGBA, 'x #F00', BGR), 'rgb(0, 0, 255)');
      assert.strictEqual(await color(findHexRGBA, 'x #00F', BGR), 'rgb(255, 0, 0)');
    });

    it('keeps the RGBA alpha byte', async () => {
      const parts = rgbaParts(await color(findHexRGBA, 'x #FF000080', BGR));

      assert.deepStrictEqual(parts, { red: 0, green: 0, blue: 255, alpha: 0.5 });
    });

    it('swaps after useARGB has taken its alpha from the leading byte', async () => {
      const parts = rgbaParts(await color(findHexARGB, 'x #80FF0000', { useBGR: true }));

      assert.deepStrictEqual(parts, { red: 0, green: 0, blue: 255, alpha: 0.5 });
    });
  });

  describe('rgb() values', () => {
    it('swaps the comma syntax', async () => {
      assert.strictEqual(await color(findColorFunctionsInText, 'rgb(255, 0, 0)', BGR), 'rgb(0, 0, 255)');
    });

    it('swaps the space syntax', async () => {
      assert.strictEqual(await color(findColorFunctionsInText, 'rgb(255 0 0)', BGR), 'rgb(0 0 255)');
    });

    // A naive rebuild produced "rgba(0, 0, 255 / 0.5)", which is not valid CSS
    it('keeps legacy rgba() alpha valid', async () => {
      assert.strictEqual(await color(findColorFunctionsInText, 'rgba(255, 0, 0, 0.5)', BGR), 'rgba(0, 0, 255, 0.5)');
    });

    it('keeps slash separated alpha valid', async () => {
      assert.strictEqual(await color(findColorFunctionsInText, 'rgb(255 0 0 / 50%)', BGR), 'rgb(0 0 255 / 50%)');
    });

    it('swaps rgb values coming from a css variable', async () => {
      assert.strictEqual(await color(findColorFunctionsInText, '--brand-rgb: 255 0 0;', BGR), 'rgb(0 0 255)');
    });

    it('leaves formats that are not channel ordered alone', async () => {
      assert.strictEqual(await color(findColorFunctionsInText, 'hsl(0, 100%, 50%)', BGR), 'hsl(0, 100%, 50%)');
      assert.strictEqual(await color(findColorFunctionsInText, 'lch(50% 100 40)', BGR), 'lch(50% 100 40)');
      assert.strictEqual(await color(findColorFunctionsInText, 'oklch(0.5 0.2 40)', BGR), 'oklch(0.5 0.2 40)');
    });
  });

  describe('rgb values without a function', () => {
    it('swaps red and blue', async () => {
      assert.strictEqual(await color(findRgbNoFn, '255, 0, 0', BGR), 'rgb(0, 0, 255)');
    });
  });
});

describe('useVCL', () => {
  describe('hex values', () => {
    it('leaves three byte values as CSS', async () => {
      assert.strictEqual(await color(findHexRGBA, 'x #FF0000', VCL), 'rgb(255, 0, 0)');
      assert.strictEqual(await color(findHexRGBA, 'x #0000FF', VCL), 'rgb(0, 0, 255)');
    });

    it('reads four byte values as a high byte plus BGR', async () => {
      assert.strictEqual(await color(findHexRGBA, 'x #000000FF', VCL), 'rgb(255, 0, 0)');
      assert.strictEqual(await color(findHexRGBA, 'x #0000FF00', VCL), 'rgb(0, 255, 0)');
      assert.strictEqual(await color(findHexRGBA, 'x #00FF0000', VCL), 'rgb(0, 0, 255)');
    });

    it('skips values whose high byte is not zero', async () => {
      assert.deepStrictEqual(await colors(findHexRGBA, 'x #80000005', VCL), []);
      assert.deepStrictEqual(await colors(findHexRGBA, 'x #01FF0000', VCL), []);
    });

    // Otherwise the hex and TColor strategies both match a TColor(0x...) cast
    // and disagree, leaving two overlapping highlights in different colors
    it('reads 0x literals the same way findTColor does', async () => {
      assert.strictEqual(await color(findHexRGBA, 'x 0xFF0000', VCL), 'rgb(0, 0, 255)');
      assert.strictEqual(await color(findTColor, 'TColor($FF0000)'), 'rgb(0, 0, 255)');

      assert.strictEqual(await color(findHexRGBA, 'x 0x00FF0000', VCL), 'rgb(0, 0, 255)');
      assert.strictEqual(await color(findTColor, 'TColor($00FF0000)'), 'rgb(0, 0, 255)');
    });
  });

  describe('TColor() casts', () => {
    it('reads Delphi $ hex', async () => {
      assert.strictEqual(await color(findTColor, 'TColor($0000FF)'), 'rgb(255, 0, 0)');
      assert.strictEqual(await color(findTColor, 'TColor($00FF00)'), 'rgb(0, 255, 0)');
      assert.strictEqual(await color(findTColor, 'TColor($FF0000)'), 'rgb(0, 0, 255)');
    });

    it('reads four byte $ hex', async () => {
      assert.strictEqual(await color(findTColor, 'TColor($000000FF)'), 'rgb(255, 0, 0)');
      assert.strictEqual(await color(findTColor, 'TColor($00FF0000)'), 'rgb(0, 0, 255)');
      assert.strictEqual(await color(findTColor, 'TColor($0000FFFF)'), 'rgb(255, 255, 0)');
    });

    it('reads decimal values', async () => {
      assert.strictEqual(await color(findTColor, 'TColor(255)'), 'rgb(255, 0, 0)');
      assert.strictEqual(await color(findTColor, 'TColor(16711680)'), 'rgb(0, 0, 255)');
      assert.strictEqual(await color(findTColor, 'TColor(16777215)'), 'rgb(255, 255, 255)');
      assert.strictEqual(await color(findTColor, 'TColor(0)'), 'rgb(0, 0, 0)');
    });

    it('tolerates whitespace inside the cast', async () => {
      assert.strictEqual(await color(findTColor, 'TColor( $FF0000 )'), 'rgb(0, 0, 255)');
      assert.strictEqual(await color(findTColor, 'TColor(  255  )'), 'rgb(255, 0, 0)');
    });

    it('skips the negative system color constants', async () => {
      assert.deepStrictEqual(await colors(findTColor, 'TColor(-16777211)'), []); // clScrollBar
      assert.deepStrictEqual(await colors(findTColor, 'TColor(-16777201)'), []); // clBtnFace
      assert.deepStrictEqual(await colors(findTColor, 'TColor($FF000005)'), []);
      assert.deepStrictEqual(await colors(findTColor, 'TColor($8000000F)'), []);
    });

    it('skips casts of things that are not numeric values', async () => {
      assert.deepStrictEqual(await colors(findTColor, 'TColor(clBtnFace)'), []);
    });

    it('finds several casts on one line, skipping only the system color', async () => {
      const found = await colors(findTColor, 'A := TColor(-16777211); B := TColor(255);');

      assert.deepStrictEqual(found, ['rgb(255, 0, 0)']);
    });

    it('reports the range of the whole cast', async () => {
      const text = 'Button1.Color := TColor($00FF0000);';
      const [match] = await findTColor(text);

      assert.strictEqual(text.slice(match.start, match.end), 'TColor($00FF0000)');
    });
  });
});

// The new settings default to false, so nothing above should change the
// behaviour anyone gets without opting in.
describe('with neither setting enabled', () => {
  it('reads hex as RGB', async () => {
    assert.strictEqual(await color(findHexRGBA, 'x #FF0000', {}), 'rgb(255, 0, 0)');
    assert.strictEqual(await color(findHexRGBA, 'x #F00', {}), 'rgb(255, 0, 0)');
  });

  it('reads four byte hex as RGBA', async () => {
    const parts = rgbaParts(await color(findHexRGBA, 'x #FF000080', {}));

    assert.deepStrictEqual(parts, { red: 255, green: 0, blue: 0, alpha: 0.5 });
  });

  it('reads four byte hex as ARGB under useARGB', async () => {
    const parts = rgbaParts(await color(findHexARGB, 'x #80FF0000', {}));

    assert.deepStrictEqual(parts, { red: 255, green: 0, blue: 0, alpha: 0.5 });
  });

  it('still ignores hex preceded by a word character', async () => {
    assert.deepStrictEqual(await colors(findHexRGBA, 'abc#FF0000', {}), []);
  });

  it('leaves rgb() untouched', async () => {
    assert.strictEqual(await color(findColorFunctionsInText, 'rgb(255, 0, 0)', {}), 'rgb(255, 0, 0)');
    assert.strictEqual(await color(findRgbNoFn, '255, 0, 0', {}), 'rgb(255, 0, 0)');
  });

  it('works when no config is passed at all', async () => {
    assert.strictEqual(await color(findColorFunctionsInText, 'rgb(255, 0, 0)'), 'rgb(255, 0, 0)');
    assert.strictEqual(await color(findHexRGBA, 'x #FF0000'), 'rgb(255, 0, 0)');
    assert.strictEqual(await color(findRgbNoFn, '255, 0, 0'), 'rgb(255, 0, 0)');
  });
});
