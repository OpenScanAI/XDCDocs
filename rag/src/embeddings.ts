import { pipeline } from '@xenova/transformers';
import { EMBEDDING_MODEL } from './config.js';

let embedder: any = null;

export async function getEmbedding(text: string): Promise<number[]>;
export async function getEmbedding(texts: string[]): Promise<number[][]>;
export async function getEmbedding(texts: string | string[]): Promise<number[] | number[][]> {
  if (!embedder) {
    embedder = await pipeline('feature-extraction', EMBEDDING_MODEL);
  }
  const inputs = Array.isArray(texts) ? texts : [texts];
  const output = await embedder(inputs, { pooling: 'mean', normalize: true });
  const [batch, dim] = output.dims as [number, number];
  const vectors: number[][] = [];
  for (let i = 0; i < batch; i++) {
    vectors.push(Array.from(output.data.slice(i * dim, (i + 1) * dim)));
  }
  return Array.isArray(texts) ? vectors : vectors[0];
}
