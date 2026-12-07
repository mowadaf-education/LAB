import dns from 'node:dns/promises';
import { isBlockedIpOrHost } from '../../src/utils/webImageSearchUtils.ts';

export async function assertPublicDnsResolution(urlObj: URL): Promise<void> {
  const host = urlObj.hostname.replace(/^\[|\]$/g, '');
  if (isBlockedIpOrHost(host)) {
    throw new Error('لا يمكن الاتصال بعناوين محلية أو خاصة لأسباب أمنية.');
  }
  const isLiteralIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');
  if (isLiteralIp) return;

  const lookedUp = await dns.lookup(host, { all: true });
  if (!lookedUp || lookedUp.length === 0) {
    throw new Error('تعذر حل اسم النطاق الخاص بالرابط.');
  }
  for (const entry of lookedUp) {
    if (isBlockedIpOrHost(entry.address)) {
      throw new Error('عنوان الخادم الهدف غير مسموح به لأسباب أمنية.');
    }
  }
}
