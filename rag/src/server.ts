import express, { type Request, type Response } from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { Pinecone } from '@pinecone-database/pinecone';
import Groq from 'groq-sdk';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  PORT,
  PINECONE_API_KEY,
  PINECONE_INDEX,
  PINECONE_NAMESPACE,
  GROQ_API_KEY,
  GROQ_MODEL,
  FEEDBACK_FILE,
} from './config.js';
import { getEmbedding } from './embeddings.js';
import { findFAQ } from '../../website/src/data/faqs.js';
import { logEvent, getSummary } from './analytics.js';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const pc = new Pinecone({ apiKey: PINECONE_API_KEY });
const groq = new Groq({ apiKey: GROQ_API_KEY });

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(
  cors({
    origin: process.env.RAG_CORS_ORIGIN || true,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: Number(process.env.RATE_LIMIT_PER_HOUR || 10),
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip || 'anonymous',
  handler: (_req, res) => {
    res.status(429).json({
      error: 'Rate limit exceeded. You can ask up to 10 questions per hour.',
    });
  },
});

app.use('/api/chat', limiter);

async function retrieve(query: string, topK: number) {
  const vector = await getEmbedding(query);
  const index = pc.index(PINECONE_INDEX);
  const ns = index.namespace(PINECONE_NAMESPACE);
  const result = await ns.query({
    vector,
    topK,
    includeMetadata: true,
  });
  return (result.matches || [])
    .filter((m) => typeof m.score === 'number')
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, topK) as Array<{
      id: string;
      score: number;
      metadata?: Record<string, unknown>;
    }>;
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', index: PINECONE_INDEX, namespace: PINECONE_NAMESPACE });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, topK = 5 } = req.body as {
      messages: ChatMessage[];
      topK?: number;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    const query = lastUser?.content?.trim() || '';
    if (!query) {
      return res.status(400).json({ error: 'No user message found' });
    }

    // Deterministic FAQ layer first (unless mode=rag is explicitly requested).
    const mode = (req.query.mode as string) || 'auto';
    const faq = mode === 'faq' ? findFAQ(query) : null;
    if (faq) {
      const response = {
        answer: faq.answer,
        sources: [{ title: 'XDC Docs Assistant FAQ', url: '/' }],
        faqHit: true,
      };
      logEvent('chat', { query: query.slice(0, 200), faqHit: true, sourceCount: 1 }).catch(() => {});
      return res.json(response);
    }

    const matches = await retrieve(query, topK);
    if (matches.length === 0) {
      const response = {
        answer:
          "I couldn't find relevant information in the XDC documentation. Try rephrasing your question or browse the docs sections.",
        sources: [],
        faqHit: false,
      };
      logEvent('chat', { query: query.slice(0, 200), faqHit: false, sourceCount: 0 }).catch(() => {});
      return res.json(response);
    }

    const context = matches
      .map((m, i) => {
        const heading = String(m.metadata?.heading ?? 'Documentation');
        const text = String(m.metadata?.text ?? '');
        return `[${i + 1}] ${heading}\n${text}`;
      })
      .join('\n\n');

    const systemPrompt =
      'You are the XDC Network documentation assistant. Answer using ONLY the provided documentation context. ' +
      'Include source citations like [1], [2] in your answer. ' +
      'If the context does not contain enough information, say so clearly. ' +
      'Be concise, accurate, and helpful.';

    const recentHistory = messages.slice(-6);
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        ...recentHistory,
        {
          role: 'user',
          content: `Documentation context:\n${context}\n\nQuestion: ${query}\n\nAnswer with citations.`,
        },
      ],
      temperature: 0.2,
      max_tokens: 1024,
    });

    const answer = completion.choices[0]?.message?.content || 'No response generated.';

    const sources = matches
      .map((m, i) => ({
        title: String(m.metadata?.title ?? m.metadata?.heading ?? 'Documentation'),
        url: String(m.metadata?.url ?? '/'),
        score: m.score,
        cited: answer.includes(`[${i + 1}]`),
      }))
      .filter((s) => s.cited);

    const response = { answer, sources, faqHit: false };
    logEvent('chat', { query: query.slice(0, 200), faqHit: false, sourceCount: sources.length }).catch(() => {});
    res.json(response);
  } catch (err) {
    console.error('/api/chat error:', err);
    res.status(500).json({
      error: 'Failed to generate response. Please try again later.',
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

app.post('/api/feedback', async (req: Request, res: Response) => {
  try {
    const { messageId, rating, comment, question, answer, sources } = req.body;
    if (!messageId || !rating) {
      return res.status(400).json({ error: 'messageId and rating are required' });
    }

    const record = {
      messageId,
      rating,
      comment: comment || '',
      question: question || '',
      answer: answer || '',
      sources: sources || [],
      timestamp: new Date().toISOString(),
    };

    await fs.mkdir(path.dirname(FEEDBACK_FILE), { recursive: true });
    await fs.appendFile(FEEDBACK_FILE, JSON.stringify(record) + '\n');
    logEvent('feedback', { rating, hasComment: Boolean(comment) }).catch(() => {});
    res.json({ success: true });
  } catch (err) {
    console.error('/api/feedback error:', err);
    res.status(500).json({ error: 'Failed to save feedback' });
  }
});

app.get('/api/analytics', async (_req: Request, res: Response) => {
  try {
    const summary = await getSummary();
    res.json(summary);
  } catch (err) {
    console.error('/api/analytics error:', err);
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

async function start() {
  // Prewarm the embedding model so the first request isn't slow.
  console.log('Prewarming embedding model...');
  await getEmbedding('warmup');
  console.log('Embedding model ready.');

  app.listen(PORT, () => {
    console.log(`XDC RAG API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
