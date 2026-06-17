import 'dotenv/config';

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const PORT = Number(process.env.PORT || 3001);
export const PINECONE_API_KEY = requireEnv('PINECONE_API_KEY');
export const PINECONE_INDEX = process.env.PINECONE_INDEX || 'xdcdocs';
export const PINECONE_NAMESPACE = process.env.PINECONE_NAMESPACE || 'xdc-docs-v1';
export const GROQ_API_KEY = requireEnv('GROQ_API_KEY');
export const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';
export const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2';
export const DOCS_DIR = process.env.DOCS_DIR || '../website/docs';
export const FEEDBACK_FILE = process.env.FEEDBACK_FILE || './data/feedback.jsonl';
export const ANALYTICS_FILE = process.env.ANALYTICS_FILE || './data/analytics.jsonl';
