const assert = require('assert');
const { swapRedAndBlue, vclValueToHex } = require('../../src/lib/vcl-color');

describe('swapRedAndBlue', () => {
  it('swaps the outer channels of a six digit hex', () => {
    assert.strictEqual(swapRedAndBlue('#FF0000'), '#0000FF');
    assert.strictEqual(swapRedAndBlue('#0000FF'), '#FF0000');
  });

  it('leaves the green channel alone', () => {
    assert.strictEqual(swapRedAndBlue('#00FF00'), '#00FF00');
  });

  it('expands shorthand before swapping', () => {
    assert.strictEqual(swapRedAndBlue('#F00'), '#0000FF');
    assert.strictEqual(swapRedAndBlue('#00F'), '#FF0000');
  });

  it('keeps a trailing alpha byte in place', () => {
    assert.strictEqual(swapRedAndBlue('#FF0000AA'), '#0000FFAA');
    assert.strictEqual(swapRedAndBlue('#F00A'), '#0000FFAA');
  });
});

describe('vclValueToHex', () => {
  it('reads the low three bytes as blue, green, red', () => {
    assert.strictEqual(vclValueToHex(0x0000ff), '#ff0000');
    assert.strictEqual(vclValueToHex(0x00ff00), '#00ff00');
    assert.strictEqual(vclValueToHex(0xff0000), '#0000ff');
  });

  it('accepts a zero high byte', () => {
    assert.strictEqual(vclValueToHex(0x00ff0000), '#0000ff');
  });

  // The values Delphi's Graphics unit actually declares
  it('resolves the standard cl* constants', () => {
    const expected = {
      0: '#000000',           // clBlack
      128: '#800000',         // clMaroon
      32768: '#008000',       // clGreen
      32896: '#808000',       // clOlive
      8388608: '#000080',     // clNavy
      8388736: '#800080',     // clPurple
      8421376: '#008080',     // clTeal
      8421504: '#808080',     // clGray
      12632256: '#c0c0c0',    // clSilver
      255: '#ff0000',         // clRed
      65280: '#00ff00',       // clLime
      65535: '#ffff00',       // clYellow
      16711680: '#0000ff',    // clBlue
      16711935: '#ff00ff',    // clFuchsia
      16776960: '#00ffff',    // clAqua
      16777215: '#ffffff',    // clWhite
    };

    for (const [value, hex] of Object.entries(expected)) {
      assert.strictEqual(vclValueToHex(Number(value)), hex, `TColor(${value})`);
    }
  });

  it('rejects system colors, including the negative cl* constants', () => {
    assert.strictEqual(vclValueToHex(-16777211), null); // clScrollBar
    assert.strictEqual(vclValueToHex(-16777201), null); // clBtnFace
    assert.strictEqual(vclValueToHex(0xff000005), null);
    assert.strictEqual(vclValueToHex(0x8000000f), null);
  });

  it('rejects palette relative and palette index values', () => {
    assert.strictEqual(vclValueToHex(0x01ff0000), null);
    assert.strictEqual(vclValueToHex(0x02ff0000), null);
  });

  it('rejects values that are not numbers', () => {
    assert.strictEqual(vclValueToHex(NaN), null);
    assert.strictEqual(vclValueToHex(Infinity), null);
  });
});
