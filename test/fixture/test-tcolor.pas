{ Fixture for "color-highlight.useVCL" with TColor() casts.

  TColor() is only recognized while "color-highlight.useVCL" is true. A VCL
  color is a 32 bit value: the high byte says how to read the rest, and the low
  three bytes are ordered blue, green, red. See docs/vcl-and-bgr-colors.md. }

// Delphi hex, three bytes
var Color1 = TColor($FF0000);      // blue
var Color2 = TColor($00FF00);      // green
var Color3 = TColor($0000FF);      // red

// Delphi hex, four bytes: high byte $00 + BGR
var VclRed    = TColor($000000FF); // red
var VclLime   = TColor($0000FF00); // green
var VclBlue   = TColor($00FF0000); // blue
var VclYellow = TColor($0000FFFF); // yellow

// C-style hex
var CRed  = TColor(0x000000FF);    // red
var CBlue = TColor(0x00FF0000);    // blue

// Decimal, the form the cl* constants actually have
var clBlack   = TColor(0);         // #000000
var clMaroon  = TColor(128);       // #800000
var clGreen   = TColor(32768);     // #008000
var clOlive   = TColor(32896);     // #808000
var clNavy    = TColor(8388608);   // #000080
var clPurple  = TColor(8388736);   // #800080
var clTeal    = TColor(8421376);   // #008080
var clGray    = TColor(8421504);   // #808080
var clSilver  = TColor(12632256);  // #C0C0C0
var clRed     = TColor(255);       // #FF0000
var clLime    = TColor(65280);     // #00FF00
var clYellow  = TColor(65535);     // #FFFF00
var clBlue    = TColor(16711680);  // #0000FF
var clFuchsia = TColor(16711935);  // #FF00FF
var clAqua    = TColor(16776960);  // #00FFFF
var clWhite   = TColor(16777215);  // #FFFFFF

// Whitespace inside the cast
var Spaced1 = TColor( $FF0000 );
var Spaced2 = TColor(  0x0000FF  );
var Spaced3 = TColor( 255 );

// System colors. Read as unsigned 32 bit these are $FFxxxxxx, so the high byte
// is not $00 and they name an entry in the system palette rather than a fixed
// color. None of these should be highlighted.
var clScrollBar       = TColor(-16777211);
var clBackground      = TColor(-16777210);
var clActiveCaption   = TColor(-16777209);
var clInactiveCaption = TColor(-16777208);
var clMenu            = TColor(-16777207);
var clWindow          = TColor(-16777206);
var clWindowText      = TColor(-16777203);
var clBtnFace         = TColor(-16777201);

// Same thing written as hex, plus the palette forms
var SysColor1 = TColor($FF000005);  // system color index
var SysColor2 = TColor($8000000F);  // system color index
var Palette1  = TColor($01FF0000);  // palette relative
var Palette2  = TColor($02FF0000);  // palette index

// In expressions and property assignments
if MyColor = TColor($0000FF) then   // red
  Button1.Color := TColor($00FF0000);  // blue

Panel1.Font.Color := TColor($000000FF); // red
Label1.Color := TColor(16777215);       // white
Edit1.Color := TColor(clBtnFace);       // not a numeric value, not highlighted

// Mixed with a system color on the same line
Shape1.Brush.Color := TColor(-16777211); Shape1.Pen.Color := TColor(255);

// Array of colors
const ThemeColors: array[0..3] of TColor = (
  TColor($000000FF),  // red
  TColor($0000FF00),  // green
  TColor($00FF0000),  // blue
  TColor($0000FFFF)   // yellow
);
