/** Reduz a imagem para no máximo `maxSide` px no lado maior e devolve um data URL PNG. */
export async function downscaleLogo(file: Blob, maxSide = 600): Promise<string> {
  const isSvg = file.type === 'image/svg+xml';
  const bmp = isSvg ? await svgBitmap(file) : await createImageBitmap(file);
  // um SVG é vetorial: rasteriza sempre com o lado maior a `maxSide`
  const scale = isSvg ? maxSide / Math.max(bmp.width, bmp.height) : Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return canvas.toDataURL('image/png');
}

async function svgBitmap(file: Blob): Promise<ImageBitmap> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth || 300, h = img.naturalHeight || 150;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d')!.drawImage(img, 0, 0, w, h);
    return await createImageBitmap(c);
  } finally { URL.revokeObjectURL(url); }
}
