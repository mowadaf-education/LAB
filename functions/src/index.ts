import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { GoogleGenAI } from "@google/genai";
import { defineString } from "firebase-functions/params";

// Define the GEMINI_API_KEY as a parameter that can be provided from .env or Secret Manager
const geminiApiKey = defineString('GEMINI_API_KEY');

const ALLOWED_MODELS = ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];

export const generateContent = onCall({ cors: true }, async (request) => {
  try {
    // 1. Enforce strict authentication
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated to invoke Gemini assistant.');
    }

    const data = request.data;
    let { model, contents, config } = data;

    if (!contents) {
      throw new HttpsError('invalid-argument', 'Contents are required.');
    }

    // Input size limit (allow up to 4 MB when inlineData image is attached, 25 KB for text-only)
    const contentsStr = JSON.stringify(contents);
    const hasInlineData = contentsStr.includes('inlineData');
    const maxLen = hasInlineData ? 4_000_000 : 25_000;
    if (contentsStr.length > maxLen) {
      throw new HttpsError('invalid-argument', 'Payload exceeds maximum allowed length.');
    }

    if (!model || !ALLOWED_MODELS.includes(model)) {
      model = 'gemini-4-hydrogen';
    }

    const safeConfig: Record<string, any> | undefined =
      config && typeof config === 'object' && !Array.isArray(config)
        ? (['systemInstruction', 'temperature', 'topP', 'topK', 'maxOutputTokens', 'responseMimeType', 'responseSchema'] as const).reduce(
            (acc, key) => {
              if (config[key] !== undefined) acc[key] = config[key];
              return acc;
            },
            {} as Record<string, any>
          )
        : undefined;

    const apiKey = geminiApiKey.value() || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      logger.error('Gemini API key is missing.');
      throw new HttpsError('internal', 'Server configuration error.');
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const candidateModels = Array.from(new Set([model, 'gemini-4-hydrogen', 'gemini-3.1-flash-lite']));
    let lastError: any = null;
    for (const currentModel of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: currentModel,
          contents,
          config: safeConfig
        });
        return {
          text: response.text
        };
      } catch (err: any) {
        lastError = err;
        const msg = err?.message || String(err);
        if (msg.includes('503') || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
          continue;
        }
        break;
      }
    }
    throw lastError;

  } catch (error: any) {
    logger.error('Error calling Gemini API:', error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', 'Failed to generate content', error?.message || '');
  }
});
