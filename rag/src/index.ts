import { Pinecone } from '@pinecone-database/pinecone';
import { PINECONE_API_KEY, PINECONE_INDEX, PINECONE_NAMESPACE, DOCS_DIR } from './config.js';
import { loadDocs } from './chunker.js';
import { getEmbedding } from './embeddings.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(__dirname, '..', DOCS_DIR);

const pc = new Pinecone({ apiKey: PINECONE_API_KEY });

async function ensureIndex(dimension: number) {
  const indexes = await pc.listIndexes();
  const existing = indexes.indexes?.find((idx) => idx.name === PINECONE_INDEX);
  if (existing) {
    if (existing.dimension !== dimension) {
      throw new Error(
        `Index ${PINECONE_INDEX} exists with dimension ${existing.dimension}, expected ${dimension}`
      );
    }
    console.log(`Using existing index "${PINECONE_INDEX}" (${dimension}d)`);
    return;
  }

  console.log(`Creating index "${PINECONE_INDEX}" (${dimension}d)...`);
  await pc.createIndex({
    name: PINECONE_INDEX,
    dimension,
    metric: 'cosine',
    spec: {
      serverless: { cloud: 'aws', region: 'us-east-1' },
    },
  });

  // Wait until the index is ready.
  let ready = false;
  while (!ready) {
    const desc = await pc.describeIndex(PINECONE_INDEX);
    ready = desc.status?.ready ?? false;
    if (!ready) {
      console.log('Waiting for index to be ready...');
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function main() {
  console.log('Loading docs from', docsDir);
  const docs = await loadDocs(docsDir);
  console.log(`Loaded ${docs.length} chunks`);

  if (docs.length === 0) {
    throw new Error('No documentation chunks found.');
  }

  // Compute dimension from a sample embedding.
  const sample = await getEmbedding(docs[0].text);
  const dimension = sample.length;
  await ensureIndex(dimension);

  const index = pc.index(PINECONE_INDEX);
  const ns = index.namespace(PINECONE_NAMESPACE);

  // Delete existing vectors in this namespace before re-indexing.
  console.log('Clearing existing namespace vectors...');
  try {
    await ns.deleteAll();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('404')) {
      console.log('Namespace was empty or not found, starting fresh.');
    } else {
      throw err;
    }
  }

  const batches = chunkArray(docs, 32);
  let upserted = 0;

  for (const batch of batches) {
    const vectors = await getEmbedding(batch.map((d) => d.text));
    const records = batch.map((doc, i) => ({
      id: doc.id,
      values: vectors[i],
      metadata: {
        ...doc.metadata,
        text: doc.text.slice(0, 1000),
      },
    }));

    for (const slice of chunkArray(records, 100)) {
      await ns.upsert(slice);
      upserted += slice.length;
      console.log(`Upserted ${upserted}/${docs.length}`);
    }
  }

  console.log(`Indexing complete: ${upserted} chunks in namespace "${PINECONE_NAMESPACE}"`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
