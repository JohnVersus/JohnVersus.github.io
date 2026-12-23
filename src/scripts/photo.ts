import { download, prettySize } from './files';
import { fileFromClipboard, isImage, watchDrop, watchPaste } from './paste';

export async function fitPhoto(file: File, targetBytes: number) {
  const bitmap = await createImageBitmap(file);
  try {
    return await fit(bitmap, targetBytes);
  } finally {
    bitmap.close();
  }
}

function jpeg(bitmap: ImageBitmap, width: number, height: number, quality: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not prepare the picture.');
  ctx.drawImage(bitmap, 0, 0, width, height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('This browser could not save the picture.'))),
      'image/jpeg',
      quality,
    );
  });
}

async function fit(bitmap: ImageBitmap, target: number) {
  let width = bitmap.width;
  let height = bitmap.height;
  const longest = Math.max(width, height);
  if (longest > 2400) {
    const scale = 2400 / longest;
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }
  let best: Blob | null = null;
  for (let round = 0; round < 9; round++) {
    let low = 0.35;
    let high = 0.92;
    let chosen: Blob | null = null;
    for (let step = 0; step < 7; step++) {
      const quality = (low + high) / 2;
      const blob = await jpeg(bitmap, width, height, quality);
      if (blob.size <= target) {
        chosen = blob;
        low = quality;
      } else {
        high = quality;
      }
    }
    if (chosen) return chosen;
    best = await jpeg(bitmap, width, height, 0.35);
    if (width <= 280 || height <= 280) return best;
    width = Math.round(width * 0.82);
    height = Math.round(height * 0.82);
  }
  return best!;
}

export function bindSizePresets(
  root: ParentNode,
  input: HTMLInputElement,
  onChange?: (kb: number) => void,
) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-kb]')];
  const show = (kb: number) => {
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', Number(button.dataset.kb) === kb ? 'true' : 'false');
    });
    onChange?.(kb);
  };
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const kb = Number(button.dataset.kb) || 50;
      input.value = String(kb);
      show(kb);
    });
  });
  input.addEventListener('input', () => {
    const kb = Number(input.value);
    show(Number.isFinite(kb) && kb > 0 ? kb : 50);
  });
  show(Number(input.value) || 50);
}

export function bindPhotoForm(measure?: HTMLElement | null) {
  const form = document.querySelector<HTMLFormElement>('#photo-form');
  const fileInput = document.querySelector<HTMLInputElement>('#photo');
  const targetInput = document.querySelector<HTMLInputElement>('#target');
  const status = document.querySelector<HTMLParagraphElement>('#status');
  const outSize = document.querySelector('#out-size');
  const outNote = document.querySelector('#out-note');
  const saved = document.querySelector('#saved');
  const meter = document.querySelector<HTMLElement>('#meter-fill');
  const before = document.querySelector<HTMLImageElement>('#before-preview');
  const preview = document.querySelector<HTMLImageElement>('#out-preview');
  const beforeCaption = document.querySelector('#before-caption');
  const afterCaption = document.querySelector('#after-caption');
  const pair = document.querySelector<HTMLElement>('#pair');
  const save = document.querySelector<HTMLButtonElement>('#save');
  const pasteButton = document.querySelector<HTMLButtonElement>('#paste-photo');
  if (!form || !fileInput || !targetInput || !status || !outSize || !outNote || !saved || !meter || !before || !preview || !pair || !save) {
    return;
  }

  let ready: Blob | null = null;
  let previewUrl = '';
  let originalUrl = '';
  let busy = false;
  let applying = false;

  const rememberUrl = (current: string, next: string) => {
    if (current) URL.revokeObjectURL(current);
    return next;
  };

  const useFile = (file: File) => {
    if (applying || busy) return;
    applying = true;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    fileInput.files = transfer.files;
    originalUrl = rememberUrl(originalUrl, URL.createObjectURL(file));
    before.src = originalUrl;
    if (beforeCaption) beforeCaption.textContent = `Original · ${prettySize(file.size)}`;
    pair.hidden = false;
    applying = false;
    form.requestSubmit();
  };

  bindSizePresets(form, targetInput, (kb) => {
    if (measure) measure.textContent = `${kb} KB`;
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) useFile(file);
  });

  watchPaste(isImage, useFile);
  watchDrop(form, (files) => {
    const file = files.find(isImage);
    if (file) useFile(file);
  });
  pasteButton?.addEventListener('click', async () => {
    try {
      const file = await fileFromClipboard(isImage);
      if (!file) {
        status.textContent = 'No picture was on the clipboard. Copy a photo first, then paste.';
        return;
      }
      useFile(file);
    } catch {
      status.textContent = 'Pasting was blocked. Use Ctrl+V, or choose the photo instead.';
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const file = fileInput.files?.[0];
    if (!file || busy) return;
    const target = Math.max(10, Number(targetInput.value) || 50) * 1024;
    busy = true;
    save.disabled = true;
    status.textContent = 'Making a smaller copy…';
    if (afterCaption) afterCaption.textContent = 'Working…';
    try {
      ready = await fitPhoto(file, target);
      previewUrl = rememberUrl(previewUrl, URL.createObjectURL(ready));
      preview.src = previewUrl;
      const view = await createImageBitmap(ready);
      const dims = `${view.width} × ${view.height}`;
      view.close();
      const cut = file.size > 0 ? Math.max(0, Math.round((1 - ready.size / file.size) * 100)) : 0;
      outSize.hidden = false;
      outSize.textContent = prettySize(ready.size);
      saved.hidden = cut < 1;
      saved.textContent = cut >= 1 ? `Cut down by ${cut}%` : '';
      meter.style.width = `${cut}%`;
      meter.parentElement?.toggleAttribute('hidden', cut < 1);
      if (afterCaption) afterCaption.textContent = `Smaller · ${prettySize(ready.size)}`;
      outNote.textContent =
        ready.size <= target
          ? `It fits under ${prettySize(target)}, at ${dims}.`
          : `This is as small as it would go, at ${dims}.`;
      save.hidden = false;
      status.textContent = 'Ready to download.';
    } catch {
      status.textContent = 'That picture could not be opened. Try saving it as a regular photo first.';
      if (afterCaption) afterCaption.textContent = 'Could not read it';
    }
    busy = false;
    save.disabled = false;
  });

  save.addEventListener('click', () => {
    if (ready) download(ready, 'smaller-photo.jpg');
  });
}
