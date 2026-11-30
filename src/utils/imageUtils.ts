const MAX_DATA_URL_LENGTH = 380_000;

export function resizeImageFileToDataUrl(
  file: File,
  maxDim: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let currentMaxDim = maxDim;
        let dataUrl = '';

        for (let pass = 0; pass < 4; pass++) {
          const scale = Math.min(1, currentMaxDim / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Canvas context unavailable'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);

          const qualities = [0.84, 0.72, 0.6, 0.48];
          for (const quality of qualities) {
            dataUrl = canvas.toDataURL('image/jpeg', quality);
            if (dataUrl.length <= MAX_DATA_URL_LENGTH) {
              URL.revokeObjectURL(objectUrl);
              resolve(dataUrl);
              return;
            }
          }
          currentMaxDim = Math.round(currentMaxDim * 0.75);
        }

        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };
    img.src = objectUrl;
  });
}
