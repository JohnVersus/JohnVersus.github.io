import { download, prettySize } from './files';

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
  const result = document.querySelector<HTMLDivElement>('#result');
  const outSize = document.querySelector('#out-size');
  const outNote = document.querySelector('#out-note');
  const saved = document.querySelector('#saved');
  const meter = document.querySelector<HTMLElement>('#meter-fill');
  const preview = document.querySelector<HTMLImageElement>('#out-preview');
  const save = document.querySelector<HTMLButtonElement>('#save');
  if (!form || !fileInput || !targetInput || !status || !result || !outSize || !outNote || !saved || !meter || !preview || !save) {
    return;
  }

  let ready: Blob | null = null;
  let previewUrl = '';
  let busy = false;

  bindSizePresets(form, targetInput, (kb) => {
    if (measure) measure.textContent = `${kb} KB`;
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files?.[0] && !busy) form.requestSubmit();
  });

  form.addEventListener('dragenter', (event) => {
    event.preventDefault();
    form.classList.add('is-over');
  });
  form.addEventListener('dragover', (event) => {
    event.preventDefault();
    form.classList.add('is-over');
  });
  form.addEventListener('dragleave', () => form.classList.remove('is-over'));
  form.addEventListener('drop', (event) => {
    event.preventDefault();
    form.classList.remove('is-over');
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    fileInput.files = transfer.files;
    fileInput.dispatchEvent(new Event('change', { bubbles: true }));
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const file = fileInput.files?.[0];
    if (!file || busy) return;
    const target = Math.max(10, Number(targetInput.value) || 50) * 1024;
    busy = true;
    save.disabled = true;
    status.textContent = 'Making a smaller copy…';
    result.hidden = true;
    try {
      ready = await fitPhoto(file, target);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(ready);
      preview.src = previewUrl;
      const view = await createImageBitmap(ready);
      const dims = `${view.width} × ${view.height}`;
      view.close();
      const cut = file.size > 0 ? Math.max(0, Math.round((1 - ready.size / file.size) * 100)) : 0;
      outSize.textContent = prettySize(ready.size);
      saved.hidden = cut < 1;
      saved.textContent = cut >= 1 ? `Cut down by ${cut}%` : '';
      meter.style.width = `${cut}%`;
      meter.parentElement?.toggleAttribute('hidden', cut < 1);
      outNote.textContent =
        ready.size <= target
          ? `It fits under ${prettySize(target)}, at ${dims}. The original was ${prettySize(file.size)}.`
          : `This is as small as it would go, at ${dims}. The original was ${prettySize(file.size)}.`;
      result.hidden = false;
      status.textContent = 'Ready to download.';
    } catch {
      status.textContent = 'That picture could not be opened. Try saving it as a regular photo first.';
    }
    busy = false;
    save.disabled = false;
  });

  save.addEventListener('click', () => {
    if (ready) download(ready, 'smaller-photo.jpg');
  });
}
