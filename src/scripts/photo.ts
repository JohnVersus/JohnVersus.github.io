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
