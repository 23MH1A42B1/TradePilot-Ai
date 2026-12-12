import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Gemini API access was denied or the API key is invalid. Please check your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Gemini API quota exceeded. Please try again shortly or upgrade your key in Settings > Secrets.',
    };
  }
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: raw };
  }
  return {
    status: 500,
    message: `AI service error: ${raw}`,
  };
}

interface AssistantRequestBody {
  prompt?: string;
  exchange?: string;
  marketContext?: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}

app.post('/api/ai/assistant', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as AssistantRequestBody;
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    const exchange = body.exchange === 'BSE' ? 'BSE' : 'NSE';
    const marketContext =
      typeof body.marketContext === 'string' ? body.marketContext.slice(0, 4000) : '';
    const historySnippet = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
          .join('\n')
      : '';

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        `Active Exchange: ${exchange}`,
        marketContext ? `Live Session Snapshot:\n${marketContext}` : '',
        historySnippet ? `Recent Conversation:\n${historySnippet}` : '',
        `User Query: ${prompt}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
      config: {
        systemInstruction:
          'You are TradePilot AI, an institutional-grade Indian equity market (NSE & BSE) research assistant. Always ground your analysis in the provided live session snapshot (prices in ₹ INR, NIFTY 50, SENSEX, BANK NIFTY, FII/DII flows, sector momentum, and technical indicators). Never give guaranteed profit promises or execute trades; include probabilistic framing. Keep summaries concise (2-3 sentences), technical drivers crisp (3 bullet strings), and risk factors practical (3 bullet strings).',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description:
                'Short structured brief title, e.g., "RELIANCE (NSE) · Structured AI Brief" or "NIFTY 50 · Intraday Market Brief".',
            },
            bias: {
              type: Type.STRING,
              description: 'One of: Bullish, Bearish, Neutral',
            },
            confidence: {
              type: Type.INTEGER,
              description: 'Model confidence percentage between 55 and 92.',
            },
            summary: {
              type: Type.STRING,
              description: 'Concise 2-3 sentence analytical summary referencing ₹ levels and indicators.',
            },
            technicalDrivers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exactly 3 short technical or institutional driver points (no leading bullet characters).',
            },
            riskFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exactly 3 short risk factor or invalidation points (no leading bullet characters).',
            },
          },
          required: ['title', 'bias', 'confidence', 'summary', 'technicalDrivers', 'riskFactors'],
        },
      },
    });

    const text = (response.text ?? '').trim();
    if (!text) {
      res.status(502).json({ error: 'Received an empty response from the AI model.' });
      return;
    }

    const parsed = JSON.parse(text);
    res.json({ brief: parsed });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

interface PredictRequestBody {
  symbol?: string;
  companyName?: string;
  exchange?: string;
  price?: number;
  changePct?: number;
  rsi?: number;
  macd?: number;
  ema20?: number;
  sma50?: number;
  s1?: number;
  r1?: number;
  sector?: string;
}

app.post('/api/ai/predict', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as PredictRequestBody;
    const symbol = typeof body.symbol === 'string' ? body.symbol.trim().toUpperCase() : '';
    if (!symbol) {
      res.status(400).json({ error: 'Stock symbol is required.' });
      return;
    }

    const exchange = body.exchange === 'BSE' ? 'BSE' : 'NSE';
    const price = Number(body.price) || 1000;
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate an intraday statistical forecast for ${symbol} (${body.companyName || symbol}) on ${exchange}.
Sector: ${body.sector || 'Equities'}
Current Price: ₹${price.toFixed(2)}
Today Change: ${Number(body.changePct ?? 0).toFixed(2)}%
RSI (14): ${body.rsi ?? 55}
MACD: ${body.macd ?? 1.2}
EMA 20: ₹${body.ema20 ?? price * 0.99}
SMA 50: ₹${body.sma50 ?? price * 0.97}
Support S1: ₹${body.s1 ?? price * 0.985}
Resistance R1: ₹${body.r1 ?? price * 1.02}`,
      config: {
        systemInstruction:
          'You are TradePilot AI quantitative intraday model TP-ML v4.2 for Indian equities (NSE/BSE). Output calibrated, realistic intraday price range numbers (within ~0.5% to 2.8% of current price) consistent with the provided RSI, MACD, EMA 20, support, and resistance. Always frame outputs as illustrative statistical estimates.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            direction: {
              type: Type.STRING,
              description: 'Must be exactly one of: Bullish, Bearish, Neutral',
            },
            biasLabel: {
              type: Type.STRING,
              description: 'Short label like "Upward Bias", "Downward Bias", or "Range-Bound".',
            },
            rangeLow: {
              type: Type.NUMBER,
              description: 'Lower bound of predicted intraday close range in INR.',
            },
            rangeHigh: {
              type: Type.NUMBER,
              description: 'Upper bound of predicted intraday close range in INR.',
            },
            expectedMoveText: {
              type: Type.STRING,
              description: 'Short text like "Expected move: +0.95% to +2.15%"',
            },
            confidence: {
              type: Type.INTEGER,
              description: 'Integer confidence score between 58 and 89.',
            },
            convictionLabel: {
              type: Type.STRING,
              description: 'Short conviction label like "High Conviction", "Moderate Conviction", or "Cautious".',
            },
            rationale: {
              type: Type.STRING,
              description: 'One concise sentence summarizing the quantitative rationale.',
            },
          },
          required: [
            'direction',
            'biasLabel',
            'rangeLow',
            'rangeHigh',
            'expectedMoveText',
            'confidence',
            'convictionLabel',
            'rationale',
          ],
        },
      },
    });

    const text = (response.text ?? '').trim();
    if (!text) {
      res.status(502).json({ error: 'Received an empty prediction from the AI model.' });
      return;
    }

    const parsed = JSON.parse(text);
    res.json({ prediction: parsed });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TradePilot AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
