# [vscode-ext-color-highlight](https://github.com/naumovs/vscode-ext-color-highlight)

This extension styles css/web colors found in your document.

## Install

In VSC press Ctrl+Shift+P (Cmd+Shift+P on Mac) then type ">ext install", hit enter, search "Color Highlight".

Still confused? Click "Get Started" above.

## Additional color formats

Two opt-in settings cover colors that are stored blue-first:
`color-highlight.useBGR` for BGR hex and `rgb()` values, and
`color-highlight.useVCL` for Delphi / C++Builder `TColor` values. See
[BGR and VCL color support](docs/vcl-and-bgr-colors.md).

## Development

`npm run lint`, `npm test` (the unit tests in [`test/unit`](test/unit)) and
`npm run build` are what CI runs on every pull request. <kbd>F5</kbd> launches
the extension in an Extension Development Host against the fixtures in
[`test/fixture`](test/fixture); with the recommended Mocha Test Explorer
extension the unit tests also show up in the Testing view.

## Questionnaire

Please answer the questions in this questionnaire. Your feedback is very valuable and will help me improve this extension.
[https://goo.gl/forms/5emac4WyQv7CWZOK2](https://goo.gl/forms/5emac4WyQv7CWZOK2)

## Contributors

- [chadgauth](https://github.com/chadgauth) - Support for LCH color format
- [LucasMatuszewski](https://github.com/LucasMatuszewski) - Support for floating-point numbers in hsl and rgb
- [lochstar](https://github.com/lochstar) - Styling modes for the marker
- [wskellenger](https://github.com/wskellenger) - Support for BGR and VCL/TColor color formats

Feel free to contribute!
