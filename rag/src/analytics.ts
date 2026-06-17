import fs from 'node:fs/promises';
import path from 'node:path';
import { ANALYTICS_FILE } from './config.js';

export async function logEvent(type: string, data: Record<string, unknown>) {
  try {
    await fs.mkdir(path.dirname(ANALYTICS_FILE), { recursive: true });
    const record = {
      type,
      timestamp: new Date().toISOString(),
      ...data,
    };
    await fs.appendFile(ANALYTICS_FILE, JSON.stringify(record) + '\n');
  } catch (err) {
    console.error('Analytics log failed:', err);
  }
}

interface Summary {
  totalChats: number;
  totalFeedback: number;
  thumbsUp: number;
  thumbsDown: number;
  faqHits: number;
  ragQueries: number;
  recentQueries: string[];
}

export async function getSummary(): Promise<Summary> {
  const summary: Summary = {
    totalChats: 0,
    totalFeedback: 0,
    thumbsUp: 0,
    thumbsDown: 0,
    faqHits: 0,
    ragQueries: 0,
    recentQueries: [],
  };

  try {
    const raw = await fs.readFile(ANALYTICS_FILE, 'utf8');
    const queries: string[] = [];
    for (const line of raw.split('\n')) {
      if (!line.trim()) continue;
      try {
        const event = JSON.parse(line);
        if (event.type === 'chat') {
          summary.totalChats++;
          if (event.faqHit) summary.faqHits++;
          else summary.ragQueries++;
          if (event.query && queries.length < 50) queries.push(String(event.query));
        } else if (event.type === 'feedback') {
          summary.totalFeedback++;
          if (event.rating === 'up') summary.thumbsUp++;
          else if (event.rating === 'down') summary.thumbsDown++;
        }
      } catch {
        // Ignore malformed lines.
      }
    }
    summary.recentQueries = queries;
  } catch {
    // File may not exist yet.
  }

  return summary;
}
