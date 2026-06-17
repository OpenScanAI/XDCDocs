import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { remark } from 'remark';
import remarkParse from 'remark-parse';
import { toString } from 'mdast-util-to-string';

const MAX_CHUNK_CHARS = 1200;
const OVERLAP_CHARS = 200;

export interface DocChunk {
  id: string;
  content: string;
  text: string;
  metadata: {
    source: string;
    url: string;
    title: string;
    heading: string;
  };
}

interface Section {
  level: number;
  heading: string;
  body: string;
}

function stripMd(markdown: string): string {
  try {
    const tree = remark().use(remarkParse).parse(markdown);
    return toString(tree).replace(/\s+/g, ' ').trim();
  } catch {
    return markdown.replace(/[#*`\[\](){}|]/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

function extractH1(content: string): string | undefined {
  const match = content.match(/^#\s+(.+)$/m);
  return match?.[1].trim();
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function splitByHeadings(content: string): Section[] {
  const lines = content.split('\n');
  const sections: Section[] = [];
  let current: Section | null = null;

  const flush = () => {
    if (current && current.body.trim()) {
      sections.push(current);
    }
  };

  for (const line of lines) {
    const match = line.match(/^(#{1,3})\s+(.+)$/);
    if (match) {
      flush();
      current = {
        level: match[1].length,
        heading: match[2].trim().replace(/#+$/, '').trim(),
        body: '',
      };
    } else {
      if (!current) {
        current = { level: 1, heading: '', body: '' };
      }
      current.body += line + '\n';
    }
  }
  flush();
  return sections;
}

function splitFixed(text: string): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += MAX_CHUNK_CHARS - OVERLAP_CHARS) {
    const piece = text.slice(i, i + MAX_CHUNK_CHARS).trim();
    if (piece) chunks.push(piece);
  }
  return chunks;
}

function splitBySentences(text: string): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+[\])}'" ]*(?=\s|$)/g) || [text];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}`.trim() : sentence;
    if (candidate.length > MAX_CHUNK_CHARS && current) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  return chunks.flatMap((c) => (c.length > MAX_CHUNK_CHARS ? splitFixed(c) : [c]));
}

function splitBody(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= MAX_CHUNK_CHARS) return [trimmed];

  const paragraphs = trimmed.split(/\n\s*\n/);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    const candidate = current ? `${current}\n\n${para}`.trim() : para;
    if (candidate.length > MAX_CHUNK_CHARS && current) {
      chunks.push(current.trim());
      current = para;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  return chunks.flatMap((c) => (c.length > MAX_CHUNK_CHARS ? splitBySentences(c) : [c]));
}

function chunkFile(filePath: string, docsDir: string, raw: string): DocChunk[] {
  const rel = path.relative(docsDir, filePath).replace(/\\/g, '/');
  const { data, content } = matter(raw);

  const segments = rel.split('/');
  const base = segments[0];
  const sub = segments.slice(1).join('/').replace(/\.mdx?$/, '');
  const url = !sub || sub === 'index' || sub.endsWith('/index') ? `/${base}` : `/${base}/${sub}`;

  const title = String(data.title || extractH1(content) || base).trim();
  const description = data.description ? String(data.description) : '';
  const chunks: DocChunk[] = [];

  const pushChunk = (heading: string, body: string, idx: number) => {
    const displayHeading = heading || title;
    const content = `## ${displayHeading}\n\n${body.trim()}`;
    const text = `${title}\n${displayHeading}\n${stripMd(body)}`;
    const id = `${rel}#${slugify(displayHeading)}-${idx}`;
    chunks.push({
      id,
      content,
      text,
      metadata: { source: rel, url, title, heading: displayHeading },
    });
  };

  const sections = splitByHeadings(content);
  if (sections.length === 0) {
    const prefix = description ? `${description}\n\n` : '';
    splitBody(prefix + content).forEach((body, i) => pushChunk(title, body, i));
  } else {
    sections.forEach((section, sectionIdx) => {
      const heading = section.heading || title;
      const prefix = description && sectionIdx === 0 ? `${description}\n\n` : '';
      splitBody(prefix + section.body).forEach((body, i) => pushChunk(heading, body, i));
    });
  }

  return chunks;
}

async function* walk(dir: string): AsyncGenerator<string> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(full);
    } else if (entry.isFile() && /\.mdx?$/.test(entry.name)) {
      yield full;
    }
  }
}

export async function loadDocs(docsDir: string): Promise<DocChunk[]> {
  const chunks: DocChunk[] = [];
  for await (const file of walk(docsDir)) {
    const raw = await fs.readFile(file, 'utf8');
    chunks.push(...chunkFile(file, docsDir, raw));
  }
  return chunks;
}
