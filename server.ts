import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';
const REQUEST_TIMEOUT_MS = 25000;

interface GroqChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface GroqError extends Error {
  status?: number;
}

function getGroqApiKey(): string {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GROQ_API_KEY') {
    const err = new Error(
      'GROQ_API_KEY is not configured. Please add your Groq API key in Settings > Secrets.'
    ) as GroqError;
    err.status = 500;
    throw err;
  }
  return apiKey;
}

async function callGroqJson(messages: GroqChatMessage[], temperature = 0.3): Promise<unknown> {
  const apiKey = getGroqApiKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        temperature,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = '';
      try {
        const errPayload = (await response.json()) as { error?: { message?: string } };
        detail = errPayload?.error?.message || '';
      } catch {
        detail = await response.text().catch(() => '');
      }
      const err = new Error(detail || `Groq API HTTP ${response.status}`) as GroqError;
      err.status = response.status;
      throw err;
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload?.choices?.[0]?.message?.content?.trim() ?? '';
    if (!content) {
      const err = new Error('Received an empty response from Groq.') as GroqError;
      err.status = 502;
      throw err;
    }

    return JSON.parse(content);
  } finally {
    clearTimeout(timer);
  }
}

function formatGroqError(err: unknown): { status: number; message: string } {
  const groqErr = err as GroqError;
  const raw = err instanceof Error ? err.message : String(err);

  if (groqErr?.name === 'AbortError') {
    return {
      status: 504,
      message: 'Groq AI request timed out. Please try again.',
    };
  }
  if (groqErr?.status === 401 || groqErr?.status === 403) {
    return {
      status: groqErr.status,
      message:
        'Groq API key was rejected or access was denied. Please check GROQ_API_KEY in Settings > Secrets.',
    };
  }
  if (groqErr?.status === 429) {
    return {
      status: 429,
      message: 'Groq API rate limit exceeded. Please wait a moment and try again.',
    };
  }
  if (raw.includes('GROQ_API_KEY is not configured')) {
    return { status: 500, message: raw };
  }
  return {
    status: groqErr?.status && groqErr.status >= 400 ? groqErr.status : 500,
    message: `AI service error: ${raw}`,
  };
}

function normalizeBias(val: unknown): 'Bullish' | 'Bearish' | 'Neutral' {
  const s = typeof val === 'string' ? val.trim().toLowerCase() : '';
  if (s === 'bullish') return 'Bullish';
  if (s === 'bearish') return 'Bearish';
  return 'Neutral';
}

function normalizeStringList(val: unknown, fallback: string[]): string[] {
  if (!Array.isArray(val)) return fallback;
  const cleaned = val
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, 5);
  return cleaned.length > 0 ? cleaned : fallback;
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
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 2000) : '';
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
          .filter(
            (m) =>
              m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text.trim().slice(0, 500)}`)
          .join('\n')
      : '';

    const systemPrompt = `You are TradePilot AI, an institutional-grade Indian equity market (NSE & BSE) research assistant.
Always ground your analysis in the provided live session snapshot (prices in ₹ INR, NIFTY 50, SENSEX, BANK NIFTY, FII/DII flows, sector momentum, and technical indicators).
Never give guaranteed profit promises or execute trades; include probabilistic framing.
Respond ONLY with a valid JSON object matching this exact schema:
{
  "title": "Short structured brief title, e.g., RELIANCE (NSE) · Structured AI Brief",
  "bias": "Bullish" | "Bearish" | "Neutral",
  "confidence": integer between 55 and 92,
  "summary": "Concise 2-3 sentence analytical summary referencing ₹ levels and indicators.",
  "technicalDrivers": ["3 short technical or institutional driver points without leading bullets"],
  "riskFactors": ["3 short risk factor or invalidation points without leading bullets"]
}`;

    const userContent = [
      `Active Exchange: ${exchange}`,
      marketContext ? `Live Session Snapshot:\n${marketContext}` : '',
      historySnippet ? `Recent Conversation:\n${historySnippet}` : '',
      `User Query: ${prompt}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const raw = (await callGroqJson(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      0.3
    )) as Record<string, unknown>;

    const confNum = Number(raw.confidence);
    const brief = {
      title:
        typeof raw.title === 'string' && raw.title.trim()
          ? raw.title.trim()
          : `${exchange} · Structured AI Brief`,
      bias: normalizeBias(raw.bias),
      confidence: Number.isFinite(confNum)
        ? Math.max(55, Math.min(92, Math.round(confNum)))
        : 74,
      summary:
        typeof raw.summary === 'string' && raw.summary.trim()
          ? raw.summary.trim()
          : 'Structured analysis generated based on the active market session.',
      technicalDrivers: normalizeStringList(raw.technicalDrivers, [
        'Momentum aligned with active session trend structure.',
      ]),
      riskFactors: normalizeStringList(raw.riskFactors, [
        'Watch key intraday support and resistance levels for invalidation.',
      ]),
    };

    res.json({ brief });
  } catch (err) {
    const formatted = formatGroqError(err);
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
    const symbol =
      typeof body.symbol === 'string' ? body.symbol.trim().toUpperCase().slice(0, 24) : '';
    if (!symbol) {
      res.status(400).json({ error: 'Stock symbol is required.' });
      return;
    }

    const exchange = body.exchange === 'BSE' ? 'BSE' : 'NSE';
    const companyName =
      typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 80) : symbol;
    const sector =
      typeof body.sector === 'string' ? body.sector.trim().slice(0, 60) : 'Equities';
    const price = Number.isFinite(Number(body.price)) && Number(body.price) > 0 ? Number(body.price) : 1000;
    const changePct = Number.isFinite(Number(body.changePct)) ? Number(body.changePct) : 0;
    const rsi = Number.isFinite(Number(body.rsi)) ? Number(body.rsi) : 55;
    const macd = Number.isFinite(Number(body.macd)) ? Number(body.macd) : 1.2;
    const ema20 = Number.isFinite(Number(body.ema20)) ? Number(body.ema20) : price * 0.99;
    const sma50 = Number.isFinite(Number(body.sma50)) ? Number(body.sma50) : price * 0.97;
    const s1 = Number.isFinite(Number(body.s1)) ? Number(body.s1) : price * 0.985;
    const r1 = Number.isFinite(Number(body.r1)) ? Number(body.r1) : price * 1.02;

    const systemPrompt = `You are TradePilot AI quantitative intraday model TP-ML v4.2 for Indian equities (NSE/BSE).
Output calibrated, realistic intraday price range numbers (within ~0.5% to 2.8% of current price) consistent with the provided RSI, MACD, EMA 20, support, and resistance. Always frame outputs as illustrative statistical estimates.
Respond ONLY with a valid JSON object matching this exact schema:
{
  "direction": "Bullish" | "Bearish" | "Neutral",
  "biasLabel": "Short label like Upward Bias, Downward Bias, or Range-Bound",
  "rangeLow": number (lower bound of predicted intraday close range in INR),
  "rangeHigh": number (upper bound of predicted intraday close range in INR),
  "expectedMoveText": "Short text like Expected move: +0.95% to +2.15%",
  "confidence": integer between 58 and 89,
  "convictionLabel": "Short conviction label like High Conviction, Moderate Conviction, or Cautious",
  "rationale": "One concise sentence summarizing the quantitative rationale."
}`;

    const userContent = `Generate an intraday statistical forecast for ${symbol} (${companyName}) on ${exchange}.
Sector: ${sector}
Current Price: ₹${price.toFixed(2)}
Today Change: ${changePct.toFixed(2)}%
RSI (14): ${rsi}
MACD: ${macd}
EMA 20: ₹${ema20}
SMA 50: ₹${sma50}
Support S1: ₹${s1}
Resistance R1: ₹${r1}`;

    const raw = (await callGroqJson(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      0.25
    )) as Record<string, unknown>;

    const direction = normalizeBias(raw.direction);
    const rawLow = Number(raw.rangeLow);
    const rawHigh = Number(raw.rangeHigh);
    const rangeLow = Number.isFinite(rawLow) && rawLow > 0 ? rawLow : Number((price * 0.992).toFixed(2));
    const rangeHigh =
      Number.isFinite(rawHigh) && rawHigh > rangeLow ? rawHigh : Number((price * 1.015).toFixed(2));
    const confNum = Number(raw.confidence);

    const prediction = {
      direction,
      biasLabel:
        typeof raw.biasLabel === 'string' && raw.biasLabel.trim()
          ? raw.biasLabel.trim()
          : direction === 'Bullish'
          ? 'Upward Bias'
          : direction === 'Bearish'
          ? 'Downward Bias'
          : 'Range-Bound',
      rangeLow,
      rangeHigh,
      expectedMoveText:
        typeof raw.expectedMoveText === 'string' && raw.expectedMoveText.trim()
          ? raw.expectedMoveText.trim()
          : `Expected range: ₹${rangeLow.toFixed(2)} – ₹${rangeHigh.toFixed(2)}`,
      confidence: Number.isFinite(confNum)
        ? Math.max(58, Math.min(89, Math.round(confNum)))
        : 76,
      convictionLabel:
        typeof raw.convictionLabel === 'string' && raw.convictionLabel.trim()
          ? raw.convictionLabel.trim()
          : 'Moderate Conviction',
      rationale:
        typeof raw.rationale === 'string' && raw.rationale.trim()
          ? raw.rationale.trim()
          : 'Statistical intraday estimate derived from current momentum and technical levels.',
    };

    res.json({ prediction });
  } catch (err) {
    const formatted = formatGroqError(err);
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
