# BGR and VCL color support

Two opt-in settings let the extension read colors that are stored blue-first
rather than red-first. Both default to `false`, so nothing changes unless you
turn them on.

| Setting | What it does |
| --- | --- |
| `color-highlight.useBGR` | Reads every hex and `rgb()` color as blue, green, red |
| `color-highlight.useVCL` | Reads Delphi / C++Builder `TColor` values, including `TColor(...)` casts |

Because they are usually needed for one codebase rather than for everything you
open, they are best set per project in `.vscode/settings.json`:

```json
{
  "color-highlight.useVCL": true
}
```

## BGR mode

`useBGR` swaps the red and blue channels of every color whose channels are
ordered — hex literals, `rgb()`/`rgba()`, and `rgb` values without a function
when `matchRgbWithNoFunction` is enabled.

| Value | Default | With `useBGR` |
| --- | --- | --- |
| `#FF0000` | red | **blue** |
| `#0000FF` | blue | **red** |
| `#00FF00` | green | green |
| `rgb(255, 0, 0)` | red | **blue** |

Alpha is left where it is, so `#FF0000AA` keeps its `AA`, and `useARGB` still
takes its alpha from the leading byte before the swap happens.

`hsl()`, `hwb()`, `lch()`, `oklch()` and named colors are not channel-ordered
and are unaffected.

## VCL mode

A Delphi/C++Builder `TColor` is a 32-bit value. Its high byte says how the low
three bytes should be read, and the low three bytes are ordered **blue, green,
red**:

| High byte | Meaning |
| --- | --- |
| `$00` | a literal color — the low three bytes are BGR |
| `$01`, `$02` | palette relative / palette index |
| `$80`, `$FF` | a system color index (`clBtnFace`, `clWindow`, …) |

Only literal colors have a fixed RGB value. Palette and system colors — which
is what the negative `cl*` constants are, once read as unsigned 32-bit — are
deliberately **left un-highlighted** rather than rendered as whatever color
their low bytes happen to spell.

### What `useVCL` recognizes

`TColor(...)` casts, in the three forms Delphi and C++Builder sources use:

```pascal
Button1.Color      := TColor($00FF0000);   // Delphi hex     -> blue
Label1.Font.Color  := TColor(0x000000FF);  // C-style hex    -> red
Panel1.Color       := TColor(16711680);    // decimal        -> blue
StatusLabel.Color  := TColor(-16777201);   // system color   -> not highlighted
```

Bare `0x`-prefixed hex literals are also read as VCL values while `useVCL` is
on, so `0x00FF0000` outside a cast highlights the same way as inside one.

`#`-prefixed hex is only read as a VCL value when all four bytes are spelled
out, so ordinary CSS keeps working in VCL mode:

| Value | Default | With `useVCL` |
| --- | --- | --- |
| `#FF0000` | red | red — three bytes, still CSS |
| `#00FF0000` | green | **blue** — four bytes, high byte `$00` + BGR |
| `#000000FF` | blue | **red** |
| `#0000FF00` | blue | **green** |
| `#80000005` | dark blue | not highlighted — system color |

Named `cl*` constants are not recognized; use their numeric value.

### VCL color constants

| Constant | `TColor` value | Decimal | Rendered as |
| --- | --- | --- | --- |
| `clBlack` | `$00000000` | 0 | `#000000` |
| `clMaroon` | `$00000080` | 128 | `#800000` |
| `clGreen` | `$00008000` | 32768 | `#008000` |
| `clOlive` | `$00008080` | 32896 | `#808000` |
| `clNavy` | `$00800000` | 8388608 | `#000080` |
| `clPurple` | `$00800080` | 8388736 | `#800080` |
| `clTeal` | `$00808000` | 8421376 | `#008080` |
| `clGray` | `$00808080` | 8421504 | `#808080` |
| `clSilver` | `$00C0C0C0` | 12632256 | `#C0C0C0` |
| `clRed` | `$000000FF` | 255 | `#FF0000` |
| `clLime` | `$0000FF00` | 65280 | `#00FF00` |
| `clYellow` | `$0000FFFF` | 65535 | `#FFFF00` |
| `clBlue` | `$00FF0000` | 16711680 | `#0000FF` |
| `clFuchsia` | `$00FF00FF` | 16711935 | `#FF00FF` |
| `clAqua` | `$00FFFF00` | 16776960 | `#00FFFF` |
| `clWhite` | `$00FFFFFF` | 16777215 | `#FFFFFF` |

## Using both settings together

`useVCL` already implies BGR for the values it handles, so enabling `useBGR`
alongside it is only useful if the same files also contain plain three-byte
BGR hex. For a Delphi or C++Builder project, `useVCL` on its own is what you
want.

## Fixtures

Manual test files live in [`test/fixture`](../test/fixture):
`test-bgr.css`, `test-vcl.css` and `test-tcolor.pas`. Open one, press <kbd>F5</kbd>
to start the Extension Development Host, and toggle the setting to see the
colors change (<kbd>Ctrl</kbd>+<kbd>R</kbd> reloads the host after a settings
change).
