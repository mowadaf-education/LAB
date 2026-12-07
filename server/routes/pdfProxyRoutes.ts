import { Router, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth.ts';
import { userGeminiLimiter } from '../middleware/rateLimit.ts';
import { assertPublicDnsResolution } from '../lib/ssrfDns.ts';
import { hasPdfMagicHeader, validateSafeExternalPdfUrl } from '../../src/utils/pdfViewerUtils.ts';

export function createPdfProxyRouter(): Router {
  const router = Router();

  router.post('/api/pdf-proxy', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      let currentUrl = validateSafeExternalPdfUrl(rawUrl);

      const MAX_REDIRECTS = 3;
      const MAX_BYTES = 25 * 1024 * 1024;
      let finalResponse: globalThis.Response | null = null;

      for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        await assertPublicDnsResolution(currentUrl);
        const resp = await fetch(currentUrl.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: AbortSignal.timeout(15_000),
          headers: {
            'User-Agent': 'LabEducationDZ/1.0 (https://lab-education.dz)',
            Accept: 'application/pdf,application/x-pdf,application/octet-stream,image/jpeg,image/png,image/webp;q=0.8,*/*;q=0.1',
          },
        });

        if (resp.status >= 300 && resp.status < 400) {
          const locationHeader = resp.headers.get('location');
          if (!locationHeader || hop === MAX_REDIRECTS) {
            return res.status(400).json({ error: 'تجاوز رابط الملف عدد التحويلات المسموح بها.' });
          }
          const redirected = new URL(locationHeader, currentUrl);
          currentUrl = validateSafeExternalPdfUrl(redirected.toString());
          continue;
        }

        finalResponse = resp;
        break;
      }

      if (!finalResponse || !finalResponse.ok) {
        return res.status(400).json({ error: 'تعذر تحميل الوثيقة من الرابط الخارجي.' });
      }

      const contentLength = Number(finalResponse.headers.get('content-length') || 0);
      if (contentLength > MAX_BYTES) {
        return res.status(400).json({ error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (25 MB).' });
      }

      const reader = finalResponse.body?.getReader();
      const chunks: Uint8Array[] = [];
      let totalSize = 0;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            totalSize += value.byteLength;
            if (totalSize > MAX_BYTES) {
              await reader.cancel().catch(() => undefined);
              return res.status(400).json({ error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (25 MB).' });
            }
            chunks.push(value);
          }
        }
      } else {
        const ab = await finalResponse.arrayBuffer();
        if (ab.byteLength > MAX_BYTES) {
          return res.status(400).json({ error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (25 MB).' });
        }
        chunks.push(new Uint8Array(ab));
        totalSize = ab.byteLength;
      }

      if (totalSize === 0) {
        return res.status(400).json({ error: 'الملف المستلم من الرابط الخارجي فارغ.' });
      }

      const buffer = Buffer.concat(chunks.map((c) => Buffer.from(c)));
      const rawMime = (finalResponse.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const isPdfMagic = hasPdfMagicHeader(new Uint8Array(buffer.subarray(0, 1024)));
      const isAllowedImage = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(rawMime);

      if (!isPdfMagic && !isAllowedImage) {
        return res.status(400).json({
          error: 'المصدر الخارجي لا يعيد ملف PDF صالحاً (قد يتطلب مصادقة أو رابط تحميل مباشر).',
        });
      }

      const outMime = isPdfMagic
        ? 'application/pdf'
        : rawMime === 'image/jpg'
          ? 'image/jpeg'
          : rawMime;

      res.setHeader('Content-Type', outMime);
      res.setHeader('Content-Length', String(buffer.byteLength));
      res.setHeader('Cache-Control', 'private, max-age=300');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(buffer);
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : '';
      const msg =
        errorMsg && /[\u0600-\u06FF]/.test(errorMsg)
          ? errorMsg
          : 'تعذر جلب ملف PDF من المصدر الخارجي عبر الخادم.';
      return res.status(400).json({ error: msg });
    }
  });

  return router;
}
