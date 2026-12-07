"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSpeech = exports.transcribeAudio = exports.generateContent = exports.manageUserAiKey = void 0;
const https_1 = require("firebase-functions/v2/https");
const logger = __importStar(require("firebase-functions/logger"));
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const genai_1 = require("@google/genai");
const params_1 = require("firebase-functions/params");
const aiKeyCrypto_1 = require("./aiKeyCrypto");
// Parameters configured via functions/.env or Firebase Secrets/Params
const geminiApiKey = (0, params_1.defineString)("GEMINI_API_KEY", { default: "" });
const aiKeyEncryptionSecret = (0, params_1.defineString)("AI_KEY_ENCRYPTION_SECRET", { default: "" });
const FIRESTORE_DATABASE_ID = "ai-studio-labeducationdz-1f681c2a-3337-4272-85c5-58963eeb5292";
const USER_AI_SECRETS_COLLECTION = "user_ai_secrets";
const ALLOWED_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
function getDb() {
    const app = (0, app_1.getApps)().length ? (0, app_1.getApps)()[0] : (0, app_1.initializeApp)();
    return (0, firestore_1.getFirestore)(app, FIRESTORE_DATABASE_ID);
}
function getSharedKey() {
    return (geminiApiKey.value() || process.env.GEMINI_API_KEY || "").trim();
}
function getEncryptionSecret() {
    return (aiKeyEncryptionSecret.value() || process.env.AI_KEY_ENCRYPTION_SECRET || "").trim();
}
function formatTimestamp(val) {
    if (!val)
        return null;
    if (val instanceof Date) {
        return val.toISOString();
    }
    if (typeof val.toDate === "function") {
        try {
            return val.toDate().toISOString();
        }
        catch {
            return null;
        }
    }
    if (typeof val === "string")
        return val;
    return null;
}
function mapClassifiedErrorToHttpsError(classified, keySource) {
    if (classified.code === "USER_KEY_INVALID") {
        return new https_1.HttpsError("invalid-argument", classified.messageAr, {
            code: classified.code,
            keySource,
        });
    }
    if (classified.code === "SHARED_KEY_INVALID") {
        return new https_1.HttpsError("failed-precondition", classified.messageAr, {
            code: classified.code,
            keySource,
        });
    }
    if (classified.code === "KEY_QUOTA_EXCEEDED") {
        return new https_1.HttpsError("resource-exhausted", classified.messageAr, {
            code: classified.code,
            keySource,
        });
    }
    if (classified.code === "AI_SERVICE_BUSY") {
        return new https_1.HttpsError("unavailable", classified.messageAr, {
            code: classified.code,
            keySource,
        });
    }
    return new https_1.HttpsError("internal", classified.messageAr, {
        code: classified.code,
        keySource,
    });
}
async function runConnectivityProbe(apiKey) {
    const ai = new genai_1.GoogleGenAI({
        apiKey,
        httpOptions: {
            headers: {
                "User-Agent": "aistudio-build",
            },
        },
    });
    const probeModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
    const startedAt = Date.now();
    let lastError = null;
    for (const currentModel of probeModels) {
        try {
            await ai.models.generateContent({
                model: currentModel,
                contents: "Reply with OK",
                config: {
                    maxOutputTokens: 8,
                },
            });
            return {
                modelUsed: currentModel,
                latencyMs: Math.max(1, Date.now() - startedAt),
            };
        }
        catch (err) {
            lastError = err;
            const classified = (0, aiKeyCrypto_1.classifyGeminiApiError)(err, "personal");
            if (classified.code === "AI_SERVICE_BUSY") {
                continue;
            }
            break;
        }
    }
    throw lastError;
}
exports.manageUserAiKey = (0, https_1.onCall)({ cors: true }, async (request) => {
    try {
        if (!request.auth?.uid) {
            throw new https_1.HttpsError("unauthenticated", "يرجى تسجيل الدخول لإدارة مفتاح Gemini الشخصي.");
        }
        const uid = request.auth.uid;
        const action = typeof request.data?.action === "string" ? request.data.action : "status";
        const db = getDb();
        const docRef = db.collection(USER_AI_SECRETS_COLLECTION).doc(uid);
        const sharedFallbackAvailable = Boolean(getSharedKey());
        if (action === "status") {
            const snap = await docRef.get();
            const data = snap.exists ? snap.data() : undefined;
            if (!data?.encryptedKey) {
                return {
                    hasPersonalKey: false,
                    keyLast4: null,
                    verifiedAt: null,
                    updatedAt: null,
                    sharedFallbackAvailable,
                    keySource: sharedFallbackAvailable ? "shared" : "none",
                };
            }
            return {
                hasPersonalKey: true,
                keyLast4: typeof data.keyLast4 === "string" ? data.keyLast4 : null,
                verifiedAt: formatTimestamp(data.verifiedAt),
                updatedAt: formatTimestamp(data.updatedAt),
                sharedFallbackAvailable,
                keySource: "personal",
            };
        }
        if (action === "save") {
            const rawApiKey = typeof request.data?.apiKey === "string" ? request.data.apiKey : "";
            const validation = (0, aiKeyCrypto_1.validateGeminiApiKeyFormat)(rawApiKey);
            if (!validation.valid) {
                throw new https_1.HttpsError("invalid-argument", validation.error || "صيغة المفتاح غير صالحة.", {
                    code: "INVALID_KEY_FORMAT",
                });
            }
            const secret = getEncryptionSecret();
            if (secret.length < 16) {
                logger.error("AI_KEY_ENCRYPTION_SECRET is missing or too short in Cloud Functions.");
                throw new https_1.HttpsError("failed-precondition", "خدمة التشفير السحابية تتطلب تهيئة AI_KEY_ENCRYPTION_SECRET في إعدادات Firebase Functions.", { code: "ENCRYPTION_NOT_CONFIGURED" });
            }
            const envelope = (0, aiKeyCrypto_1.encryptApiKey)(validation.cleaned, secret);
            await docRef.set({
                uid,
                encryptedKey: envelope.encryptedKey,
                iv: envelope.iv,
                authTag: envelope.authTag,
                keyLast4: envelope.keyLast4,
                keyVersion: envelope.keyVersion,
                verifiedAt: null,
                updatedAt: firestore_1.FieldValue.serverTimestamp(),
            }, { merge: true });
            return {
                hasPersonalKey: true,
                keyLast4: envelope.keyLast4,
                verifiedAt: null,
                updatedAt: new Date().toISOString(),
                sharedFallbackAvailable,
                keySource: "personal",
            };
        }
        if (action === "delete") {
            await docRef.delete();
            return {
                hasPersonalKey: false,
                keyLast4: null,
                verifiedAt: null,
                updatedAt: null,
                sharedFallbackAvailable,
                keySource: sharedFallbackAvailable ? "shared" : "none",
            };
        }
        if (action === "test") {
            const candidateApiKey = typeof request.data?.apiKey === "string" ? request.data.apiKey.trim() : "";
            if (candidateApiKey) {
                const validation = (0, aiKeyCrypto_1.validateGeminiApiKeyFormat)(candidateApiKey);
                if (!validation.valid) {
                    throw new https_1.HttpsError("invalid-argument", validation.error || "صيغة المفتاح غير صالحة.", {
                        code: "INVALID_KEY_FORMAT",
                        keySource: "personal",
                    });
                }
                try {
                    const probe = await runConnectivityProbe(validation.cleaned);
                    return {
                        ok: true,
                        keySource: "personal",
                        keyLast4: validation.cleaned.slice(-4),
                        modelUsed: probe.modelUsed,
                        latencyMs: probe.latencyMs,
                        verifiedAt: new Date().toISOString(),
                    };
                }
                catch (err) {
                    throw mapClassifiedErrorToHttpsError((0, aiKeyCrypto_1.classifyGeminiApiError)(err, "personal"), "personal");
                }
            }
            const snap = await docRef.get();
            const data = snap.exists ? snap.data() : undefined;
            if (data?.encryptedKey) {
                const secret = getEncryptionSecret();
                if (secret.length < 16) {
                    throw new https_1.HttpsError("failed-precondition", "مفتاح التشفير AI_KEY_ENCRYPTION_SECRET غير مهيأ في Firebase Functions.", { code: "ENCRYPTION_NOT_CONFIGURED" });
                }
                let decrypted;
                try {
                    decrypted = (0, aiKeyCrypto_1.decryptApiKey)(data, secret);
                }
                catch {
                    throw new https_1.HttpsError("internal", "تعذر فك تشفير المفتاح المحفوظ. يرجى إعادة حفظه.", { code: "VAULT_DECRYPT_FAILED", keySource: "personal" });
                }
                try {
                    const probe = await runConnectivityProbe(decrypted);
                    await docRef.set({ verifiedAt: firestore_1.FieldValue.serverTimestamp() }, { merge: true });
                    return {
                        ok: true,
                        keySource: "personal",
                        keyLast4: data.keyLast4 || decrypted.slice(-4),
                        modelUsed: probe.modelUsed,
                        latencyMs: probe.latencyMs,
                        verifiedAt: new Date().toISOString(),
                    };
                }
                catch (err) {
                    throw mapClassifiedErrorToHttpsError((0, aiKeyCrypto_1.classifyGeminiApiError)(err, "personal"), "personal");
                }
            }
            const sharedKey = getSharedKey();
            if (!sharedKey) {
                throw new https_1.HttpsError("failed-precondition", "لا يوجد مفتاح شخصي محفوظ ولا مفتاح مشترك على الخادم.", {
                    code: "NO_KEY_CONFIGURED",
                    keySource: "none",
                });
            }
            try {
                const probe = await runConnectivityProbe(sharedKey);
                return {
                    ok: true,
                    keySource: "shared",
                    keyLast4: null,
                    modelUsed: probe.modelUsed,
                    latencyMs: probe.latencyMs,
                    verifiedAt: new Date().toISOString(),
                };
            }
            catch (err) {
                throw mapClassifiedErrorToHttpsError((0, aiKeyCrypto_1.classifyGeminiApiError)(err, "shared"), "shared");
            }
        }
        throw new https_1.HttpsError("invalid-argument", `Unsupported action: ${action}`);
    }
    catch (error) {
        logger.error("Error in manageUserAiKey:", error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError("internal", "تعذر تنفيذ العملية على خزنة المفاتيح.");
    }
});
async function resolveUserGeminiKeyForCallable(uid) {
    let apiKey = "";
    let keySource = "shared";
    const db = getDb();
    const userSecretSnap = await db.collection(USER_AI_SECRETS_COLLECTION).doc(uid).get();
    if (userSecretSnap.exists) {
        const secretData = userSecretSnap.data();
        if (secretData?.encryptedKey) {
            const encSecret = getEncryptionSecret();
            if (encSecret.length < 16) {
                throw new https_1.HttpsError("failed-precondition", "مفتاح التشفير AI_KEY_ENCRYPTION_SECRET غير مهيأ في Firebase Functions لفك تشفير مفتاحك الشخصي.", { code: "ENCRYPTION_NOT_CONFIGURED", keySource: "personal" });
            }
            try {
                apiKey = (0, aiKeyCrypto_1.decryptApiKey)(secretData, encSecret);
                keySource = "personal";
            }
            catch {
                throw new https_1.HttpsError("internal", "تعذر فك تشفير مفتاحك الشخصي. يرجى تحديثه أو إزالته من الإعدادات.", { code: "VAULT_DECRYPT_FAILED", keySource: "personal" });
            }
        }
    }
    if (!apiKey) {
        apiKey = getSharedKey();
        keySource = "shared";
    }
    if (!apiKey) {
        logger.error("No personal or shared Gemini API key available.");
        throw new https_1.HttpsError("failed-precondition", "لا يتوفر مفتاح Gemini على الخادم حالياً. يمكنك ربط مفتاحك الشخصي من الإعدادات أو من هذه النافذة.", { code: "SHARED_KEY_MISSING", keySource: "none" });
    }
    return { apiKey, keySource };
}
exports.generateContent = (0, https_1.onCall)({ cors: true }, async (request) => {
    try {
        // 1. Enforce strict authentication
        if (!request.auth?.uid) {
            throw new https_1.HttpsError("unauthenticated", "يرجى تسجيل الدخول لاستخدام المساعد الذكي.");
        }
        const data = request.data || {};
        let { model, contents } = data;
        const config = data.config;
        if (!contents) {
            throw new https_1.HttpsError("invalid-argument", "Contents are required.");
        }
        // Input size limit (allow up to 4 MB when inlineData image is attached, 25 KB for text-only)
        const contentsStr = JSON.stringify(contents);
        const hasInlineData = contentsStr.includes("inlineData");
        const maxLen = hasInlineData ? 4000000 : 25000;
        if (contentsStr.length > maxLen) {
            throw new https_1.HttpsError("invalid-argument", "Payload exceeds maximum allowed length.");
        }
        if (!model || !ALLOWED_MODELS.includes(model)) {
            model = "gemini-4-hydrogen";
        }
        const safeConfig = config && typeof config === "object" && !Array.isArray(config)
            ? ["systemInstruction", "maxOutputTokens", "responseMimeType", "responseSchema", "thinkingConfig"].reduce((acc, key) => {
                if (config[key] !== undefined)
                    acc[key] = config[key];
                return acc;
            }, {})
            : undefined;
        // 2. Resolve per-user encrypted key first, or fall back to shared server key
        const { apiKey, keySource } = await resolveUserGeminiKeyForCallable(request.auth.uid);
        const ai = new genai_1.GoogleGenAI({
            apiKey,
            httpOptions: {
                headers: {
                    "User-Agent": "aistudio-build",
                },
            },
        });
        const candidateModels = Array.from(new Set([model, "gemini-4-hydrogen", "gemini-3.1-flash-lite"]));
        let lastError = null;
        for (const currentModel of candidateModels) {
            try {
                const response = await ai.models.generateContent({
                    model: currentModel,
                    contents,
                    config: safeConfig,
                });
                return {
                    text: response.text,
                    keySource,
                };
            }
            catch (err) {
                lastError = err;
                const classified = (0, aiKeyCrypto_1.classifyGeminiApiError)(err, keySource);
                if (classified.code === "USER_KEY_INVALID" || classified.code === "SHARED_KEY_INVALID") {
                    break;
                }
                if (classified.code === "AI_SERVICE_BUSY" || classified.code === "KEY_QUOTA_EXCEEDED") {
                    continue;
                }
                break;
            }
        }
        throw mapClassifiedErrorToHttpsError((0, aiKeyCrypto_1.classifyGeminiApiError)(lastError, keySource), keySource);
    }
    catch (error) {
        logger.error("Error calling Gemini API:", error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError("internal", "Failed to generate content", error?.message || "");
    }
});
exports.transcribeAudio = (0, https_1.onCall)({ cors: true }, async (request) => {
    try {
        if (!request.auth?.uid) {
            throw new https_1.HttpsError("unauthenticated", "يرجى تسجيل الدخول لاستخدام الإملاء الصوتي.");
        }
        const data = request.data || {};
        const rawAudioBase64 = typeof data.audioBase64 === "string" ? data.audioBase64.trim() : "";
        const rawMimeType = typeof data.mimeType === "string" ? data.mimeType.trim().split(";")[0] : "audio/webm";
        const languageHint = typeof data.languageHint === "string" ? data.languageHint.trim().slice(0, 120) : "Arabic or French";
        if (!rawAudioBase64) {
            throw new https_1.HttpsError("invalid-argument", "لم يتم استلام أي تسجيل صوتي للنسخ.");
        }
        if (rawAudioBase64.length > 5000000) {
            throw new https_1.HttpsError("invalid-argument", "مدة التسجيل الصوتي تتجاوز الحد المسموح به.");
        }
        const ALLOWED_AUDIO_MIME = [
            "audio/webm",
            "audio/mp3",
            "audio/mpeg",
            "audio/wav",
            "audio/ogg",
            "audio/mp4",
            "audio/aac",
        ];
        const safeMimeType = ALLOWED_AUDIO_MIME.includes(rawMimeType) ? rawMimeType : "audio/webm";
        const { apiKey, keySource } = await resolveUserGeminiKeyForCallable(request.auth.uid);
        const ai = new genai_1.GoogleGenAI({
            apiKey,
            httpOptions: {
                headers: {
                    "User-Agent": "aistudio-build",
                },
            },
        });
        try {
            const response = await ai.models.generateContent({
                model: "gemini-3.5-transcribe",
                contents: {
                    parts: [
                        {
                            inlineData: {
                                mimeType: safeMimeType,
                                data: rawAudioBase64,
                            },
                        },
                        {
                            text: `Transcribe this voice recording accurately as clean plain text in ${languageHint}. Keep scientific terms and numbers accurate. Return only the transcribed text without extra commentary.`,
                        },
                    ],
                },
            });
            return {
                text: (response.text ?? "").trim(),
                keySource,
            };
        }
        catch (err) {
            throw mapClassifiedErrorToHttpsError((0, aiKeyCrypto_1.classifyGeminiApiError)(err, keySource), keySource);
        }
    }
    catch (error) {
        logger.error("Error in transcribeAudio:", error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError("internal", "Failed to transcribe audio", error?.message || "");
    }
});
exports.generateSpeech = (0, https_1.onCall)({ cors: true }, async (request) => {
    try {
        if (!request.auth?.uid) {
            throw new https_1.HttpsError("unauthenticated", "يرجى تسجيل الدخول لاستخدام القراءة الصوتية.");
        }
        const data = request.data || {};
        const rawText = typeof data.text === "string" ? data.text.trim() : "";
        if (!rawText) {
            throw new https_1.HttpsError("invalid-argument", "النص المطلوب قراءته صوتياً فارغ.");
        }
        const safeText = rawText.slice(0, 3500);
        const allowedVoices = ["Puck", "Charon", "Kore", "Fenrir", "Zephyr"];
        const requestedVoice = typeof data.voiceName === "string" ? data.voiceName.trim() : "Kore";
        const voiceName = allowedVoices.includes(requestedVoice) ? requestedVoice : "Kore";
        const styleHint = typeof data.style === "string" && data.style.trim()
            ? data.style.trim().slice(0, 160)
            : "Clear, calm, articulate Modern Standard Arabic laboratory assistant";
        const { apiKey, keySource } = await resolveUserGeminiKeyForCallable(request.auth.uid);
        const ttsAi = new genai_1.GoogleGenAI({
            apiKey,
            apiVersion: "v1beta",
            httpOptions: {
                headers: {
                    "User-Agent": "aistudio-build",
                },
            },
        });
        try {
            const response = await ttsAi.models.generateContent({
                model: "gemini-3.8-flash-lite-tts",
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                text: safeText,
                                speechMetadata: {
                                    style: styleHint,
                                },
                            },
                        ],
                    },
                ],
                config: {
                    responseModalities: ["AUDIO"],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName },
                        },
                    },
                },
            });
            const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (!audioBase64) {
                throw new https_1.HttpsError("internal", "تعذر توليد الصوت من نموذج Gemini TTS.");
            }
            return {
                audioBase64,
                mimeType: "audio/wav",
                keySource,
            };
        }
        catch (err) {
            if (err instanceof https_1.HttpsError)
                throw err;
            throw mapClassifiedErrorToHttpsError((0, aiKeyCrypto_1.classifyGeminiApiError)(err, keySource), keySource);
        }
    }
    catch (error) {
        logger.error("Error in generateSpeech:", error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError("internal", "Failed to generate speech", error?.message || "");
    }
});
//# sourceMappingURL=index.js.map