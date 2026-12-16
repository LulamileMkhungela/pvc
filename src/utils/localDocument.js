import { checkExtractedDocument } from './documentRules.js';

// Runs entirely in the browser. The checks are screening aids, not proof of authenticity.
export async function verifyLocalDocument(file, docType, fields = {}) {
  const image = /^image\/(png|jpe?g|webp|gif|bmp)$/i.test(file.type);
  const pdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  const validSize = file.size >= 1024 && file.size <= 10 * 1024 * 1024;
  const checks = [
    { label: 'File type', ok: image || pdf, detail: image || pdf ? `Accepted file type (${file.type || 'PDF'}).` : 'Please upload a PDF, JPG, PNG or WebP image.' },
    { label: 'File size', ok: validSize, detail: validSize ? `File size looks good (${Math.round(file.size / 1024)} KB).` : 'File must be between 1 KB and 10 MB.' },
  ];
  if (!validSize || (!image && !pdf)) return { verdict: 'fail', checks };
  if (docType === 'photo') return { verdict: image && file.size >= 5120 ? 'pass' : 'fail', checks: [...checks, { label: 'Photo', ok: image && file.size >= 5120, detail: image && file.size >= 5120 ? 'Image file accepted; visual review is still needed.' : 'Upload an image of at least 5 KB.' }] };
  let text = '', ocrConfidence = null, extractionMethod = 'local';
  let worker;
  try {
    const ocr = async (input) => {
      if (!worker) {
        const { createWorker } = await import('tesseract.js');
        const base = new URL(`${import.meta.env.BASE_URL}ocr/`, window.location.origin).href;
        worker = await createWorker('eng', 1, { workerPath: `${base}worker.min.js`, corePath: `${base}core.js`, langPath: base, gzip: true, cacheMethod: 'none' });
      }
      const { data } = await worker.recognize(input);
      ocrConfidence = data.confidence;
      return data.text || '';
    };
    if (image) { text = await ocr(file); extractionMethod = 'local-image-ocr'; }
    else {
      const pdfjs = await import('pdfjs-dist');
      const workerUrl = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl.default;
      const pdfDoc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      if (pdfDoc.numPages > 5) throw new Error('PDFs are limited to five pages for local checking.');
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const content = await page.getTextContent();
        let pageText = content.items.map(item => item.str || '').join(' ');
        if (pageText.trim().length < 20) {
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
          if (canvas.width * canvas.height > 16000000) throw new Error('PDF page is too large to check locally.');
          await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
          pageText = await ocr(canvas);
          canvas.width = canvas.height = 0;
        }
        text += ` ${pageText}`;
      }
      extractionMethod = 'local-pdf';
    }
    const readable = text.trim().length >= 10;
    checks.push({ label: 'Document readable', ok: readable, detail: readable ? 'Text was read locally on this device.' : 'Could not read clear text. Try a clearer image or PDF.' });
  } catch (err) {
    checks.push({ label: 'Document readable', ok: false, detail: `Could not read this file locally: ${err.message || 'read error'}` });
  } finally { if (worker) await worker.terminate(); }
  return checkExtractedDocument({ text, checks, docType, fields, mimeType: file.type, originalName: file.name, size: file.size, extractionMethod, ocrConfidence });
}
