export function resizeCanvasToDisplaySize(
  c: HTMLCanvasElement,
  maxTex2D: number,
  dprCap = 2
): boolean {
  const dpr = Math.min(devicePixelRatio ?? 1, dprCap);

  const targetW = Math.floor(c.clientWidth * dpr);
  const targetH = Math.floor(c.clientHeight * dpr);

  const w = Math.min(targetW, maxTex2D);
  const h = Math.min(targetH, maxTex2D);

  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
    return true;
  }
  return false;
}
