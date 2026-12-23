import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';

export type ShrinkResult = {
  bytes: Uint8Array;
  pages: number;
  images: number;
  kind: 'sharp' | 'scan' | 'soft';
};

type JpegJob = {
  ref: ReturnType<PDFDocument['context']['enumerateIndirectObjects']> extends Iterable<infer T> ? T extends [infer R, unknown] ? R : never : never;
  bytes: Uint8Array;
  width: number;
  height: number;
};

function filterName(value: unknown) {
  const text = String(value ?? '');
  return text.startsWith('/') ? text.slice(1) : text;
}

async function recompressJpeg(bytes: Uint8Array, quality: number, maxEdge: number) {
  const blob = new Blob([bytes], { type: 'image/jpeg' });
  const bitmap = await createImageBitmap(blob);
  let width = bitmap.width || 1;
  let height = bitmap.height || 1;
  const longest = Math.max(width, height);
  if (longest > maxEdge) {
    const scale = maxEdge / longest;
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return null;
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  if (!out) return null;
  return { bytes: new Uint8Array(await out.arrayBuffer()), width, height };
}

function replaceJpeg(pdf: PDFDocument, ref: JpegJob['ref'], next: { bytes: Uint8Array; width: number; height: number }) {
  const existing = pdf.context.lookup(ref);
  if (!(existing instanceof PDFRawStream)) return;
  const dict = existing.dict;
  dict.set(PDFName.of('Width'), pdf.context.obj(next.width));
  dict.set(PDFName.of('Height'), pdf.context.obj(next.height));
  dict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
  dict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
  dict.set(PDFName.of('BitsPerComponent'), pdf.context.obj(8));
  dict.set(PDFName.of('Length'), pdf.context.obj(next.bytes.length));
  dict.delete(PDFName.of('DecodeParms'));
  pdf.context.assign(ref, PDFRawStream.of(dict, next.bytes));
}

function collectJpegs(pdf: PDFDocument): JpegJob[] {
  const jobs: JpegJob[] = [];
  for (const [ref, obj] of pdf.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const dict = obj.dict;
    if (filterName(dict.lookup(PDFName.of('Subtype'))) !== 'Image') continue;
    if (filterName(dict.lookup(PDFName.of('Filter'))) !== 'DCTDecode') continue;
    if (dict.lookup(PDFName.of('SMask')) || dict.lookup(PDFName.of('Mask')) || dict.lookup(PDFName.of('ImageMask'))) continue;
    const width = Number(dict.lookup(PDFName.of('Width')));
    const height = Number(dict.lookup(PDFName.of('Height')));
    if (!width || !height || (width < 90 && height < 90)) continue;
    jobs.push({ ref, bytes: obj.contents.slice(), width, height });
  }
  return jobs;
}

async function textLength(data: Uint8Array) {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({ data: data.slice() }).promise;
  let count = 0;
  const sample = Math.min(doc.numPages, 6);
  for (let number = 1; number <= sample; number++) {
    const page = await doc.getPage(number);
    const content = await page.getTextContent();
    for (const item of content.items) {
      if ('str' in item) count += item.str.trim().length;
    }
  }
  return { count, pages: doc.numPages };
}

export async function shrinkPdfSharp(data: ArrayBuffer, target: number): Promise<ShrinkResult> {
  const source = new Uint8Array(data);
  const sample = await textLength(source);
  const scan = sample.count < 80;
  const pdf = await PDFDocument.load(source);
  const jobs = collectJpegs(pdf);
  let quality = scan ? 0.78 : 0.7;
  let maxEdge = scan ? 2000 : 1600;
  const rounds = scan ? 3 : 4;
  for (let round = 0; round < rounds; round++) {
    for (const job of jobs) {
      try {
        const next = await recompressJpeg(job.bytes, quality, maxEdge);
        if (next && next.bytes.length + 800 < job.bytes.length) {
          replaceJpeg(pdf, job.ref, next);
          job.bytes = next.bytes;
          job.width = next.width;
          job.height = next.height;
        }
      } catch {
        // Leave this picture alone if the browser cannot read it.
      }
    }
    const out = await pdf.save({ useObjectStreams: true });
    if (out.byteLength <= target) {
      return {
        bytes: out.byteLength < source.byteLength ? out : source,
        pages: sample.pages,
        images: jobs.length,
        kind: scan ? 'scan' : 'sharp',
      };
    }
    quality = Math.max(scan ? 0.55 : 0.45, quality - 0.1);
    maxEdge = Math.round(maxEdge * 0.8);
  }
  const out = await pdf.save({ useObjectStreams: true });
  return {
    bytes: out.byteLength < source.byteLength ? out : source,
    pages: sample.pages,
    images: jobs.length,
    kind: scan ? 'scan' : 'sharp',
  };
}

async function pagesToJpegs(fileBytes: Uint8Array, scale: number, quality: number, onPage: (page: number, total: number) => void) {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({ data: fileBytes.slice() }).promise;
  if (doc.numPages > 20) throw new Error('long');
  const images: Uint8Array[] = [];
  for (let number = 1; number <= doc.numPages; number++) {
    onPage(number, doc.numPages);
    const page = await doc.getPage(number);
    const view = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(view.width));
    canvas.height = Math.max(1, Math.floor(view.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');
    await page.render({ canvasContext: ctx, viewport: view, canvas }).promise;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) throw new Error('jpeg');
    images.push(new Uint8Array(await blob.arrayBuffer()));
  }
  return images;
}

export async function shrinkPdfSoft(
  data: ArrayBuffer,
  target: number,
  onPage: (page: number, total: number) => void,
): Promise<ShrinkResult> {
  const source = new Uint8Array(data);
  let scale = 1.15;
  let quality = 0.72;
  const build = async (images: Uint8Array[]) => {
    const pdf = await PDFDocument.create();
    for (const bytes of images) {
      const image = await pdf.embedJpg(bytes);
      const page = pdf.addPage([image.width, image.height]);
      page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
    }
    return pdf.save();
  };
  let images = await pagesToJpegs(source, scale, quality, onPage);
  let bytes = await build(images);
  for (let attempt = 0; attempt < 4 && bytes.length > target; attempt++) {
    scale *= 0.78;
    quality = Math.max(0.42, quality - 0.08);
    images = await pagesToJpegs(source, scale, quality, onPage);
    bytes = await build(images);
  }
  return { bytes, pages: images.length, images: images.length, kind: 'soft' };
}

export async function drawPdfPreview(bytes: Uint8Array, canvas: HTMLCanvasElement) {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const page = await doc.getPage(1);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(2, 1000 / base.width) });
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) return doc.numPages;
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  return doc.numPages;
}
