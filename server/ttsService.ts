import { GoogleGenAI } from '@google/genai';

export interface TtsSynthesisResult {
  audioBase64: string;
  mimeType: string;
}

export class TtsServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

const MAX_TEXT_LENGTH = 320;
const MAX_CACHE_ENTRIES = 150;
const audioCache = new Map<string, string>();

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getTtsClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new TtsServiceError(
      'GEMINI_API_KEY is not configured on the server.',
      503
    );
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function setCachedAudio(key: string, base64: string): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, base64);
}

export async function synthesizeSpeech(
  rawText: unknown,
  rawVoice?: unknown
): Promise<TtsSynthesisResult> {
  if (typeof rawText !== 'string') {
    throw new TtsServiceError('Text must be a non-empty string.', 400);
  }
  const text = rawText.trim();
  if (!text || text.length > MAX_TEXT_LENGTH) {
    throw new TtsServiceError(
      `Text must be between 1 and ${MAX_TEXT_LENGTH} characters.`,
      400
    );
  }

  const allowedVoices = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'] as const;
  const voiceName =
    typeof rawVoice === 'string' &&
    (allowedVoices as readonly string[]).includes(rawVoice)
      ? rawVoice
      : 'Kore';

  const cacheKey = `${voiceName}:${text}`;
  const cached = audioCache.get(cacheKey);
  if (cached) {
    return { audioBase64: cached, mimeType: 'audio/wav' };
  }

  const ttsAi = getTtsClient();

  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style:
                    'Warm, friendly, expressive English teacher speaking naturally and clearly at an unhurried, encouraging pace for teenage ESL students',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new TtsServiceError(
          'Gemini TTS returned an empty audio response.',
          502
        );
      }

      setCachedAudio(cacheKey, base64Audio);
      return { audioBase64: base64Audio, mimeType: 'audio/wav' };
    } catch (err) {
      lastError = err;
      if (err instanceof TtsServiceError) {
        throw err;
      }
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 350));
      }
    }
  }

  const msg =
    lastError instanceof Error ? lastError.message : 'Gemini TTS failed.';
  throw new TtsServiceError(msg, 502);
}
