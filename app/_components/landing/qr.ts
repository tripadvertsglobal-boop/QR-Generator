import QRCode from "qrcode";

// The dark modules of a real, scannable QR code as one SVG path in module units
// (draw it in a `0 0 size size` viewBox). Computed on the server, so the
// landing page's 3D code costs the browser nothing but markup.
export function qrModulesPath(text: string) {
  const { size, data } = QRCode.create(text, { errorCorrectionLevel: "M" }).modules;
  let d = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[y * size + x]) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return { size, d };
}
