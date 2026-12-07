import { Router, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth.ts';
import { userGeminiLimiter } from '../middleware/rateLimit.ts';
import {
  deleteUserAiKey,
  getUserAiKeyStatus,
  saveUserAiKey,
  testUserAiKey,
  verifyStoredEnvelope,
  VaultHttpError,
} from '../lib/userAiKeyVault.ts';

export function sendVaultError(res: Response, error: unknown) {
  if (error instanceof VaultHttpError) {
    return res.status(error.statusCode).json({
      error: error.message,
      code: error.code,
      ...(error.keySource ? { keySource: error.keySource } : {}),
      ...(error.canDelegateToFunctions ? { canDelegateToFunctions: true } : {}),
    });
  }
  const isDev = process.env.NODE_ENV !== 'production';
  if (isDev) console.error('Vault error:', error);
  return res.status(500).json({
    error: isDev && error instanceof Error ? error.message : 'تعذر الوصول إلى إعدادات مفتاح الذكاء الاصطناعي.',
  });
}

export function createAiKeyRouter(): Router {
  const router = Router();

  router.get('/api/user/ai-key', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const status = await getUserAiKeyStatus(req.user!.uid);
      return res.status(200).json(status);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  router.post('/api/user/ai-key/verify', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const clientEnvelope = req.body?.encryptedEnvelope;
      const result = await verifyStoredEnvelope(req.user!.uid, clientEnvelope);
      return res.status(200).json(result);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  router.put('/api/user/ai-key', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const apiKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey : '';
      const status = await saveUserAiKey(req.user!.uid, apiKey);
      return res.status(200).json(status);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  router.post('/api/user/ai-key/test', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const candidateApiKey = typeof req.body?.apiKey === 'string' ? req.body.apiKey : undefined;
      const clientEnvelope = req.body?.encryptedEnvelope;
      const result = await testUserAiKey(req.user!.uid, candidateApiKey, clientEnvelope);
      return res.status(200).json(result);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  router.delete('/api/user/ai-key', requireAuth, userGeminiLimiter, async (req: AuthRequest, res: Response) => {
    try {
      const status = await deleteUserAiKey(req.user!.uid);
      return res.status(200).json(status);
    } catch (error) {
      return sendVaultError(res, error);
    }
  });

  return router;
}
