# Welcome to XDC Network Documentation

This is the XDC Network documentation site for developers, validators, enterprises, and users. It is built with [Docusaurus](https://docusaurus.io/).

## Project structure

- `website/` — Docusaurus documentation site
- `rag/` — RAG API that powers the AI chatbot
- `render.yaml` — Render Blueprint for deploying the docs site and RAG API
- `.github/workflows/` — CI/CD workflows including automated RAG re-indexing

## Run locally

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- npm (comes with Node.js)

### 1. Start the RAG API

The AI chatbot needs the RAG API running locally.

```sh
cd rag
cp .env.example .env
# Fill in PINECONE_API_KEY and GROQ_API_KEY in .env
npm install
npm start
```

The API comes up at http://localhost:3001.

### 2. Start the documentation site

In a new terminal:

```sh
cd website
npm install
npm run start
```

The site comes up at http://localhost:3000.

### Build

```sh
cd website
npm run build
```

## AI Chatbot

The documentation site includes an AI chatbot powered by RAG (retrieval-augmented generation). It answers questions based on the XDC docs.

- Embeddings: local `Xenova/all-MiniLM-L6-v2`
- Vector database: Pinecone
- LLM: Groq `llama-3.1-8b-instant`
- Rate limit: 10 questions per hour per IP (configurable)

The chatbot appears as a floating assistant on every page. It supports conversation threads, suggested prompts, source citations, and thumbs up/down feedback.

## RAG environment variables

Create `rag/.env` from `rag/.env.example` and set:

| Variable | Description |
|----------|-------------|
| `PINECONE_API_KEY` | Pinecone API key |
| `PINECONE_INDEX` | Pinecone index name (default: `xdcdocs`) |
| `PINECONE_NAMESPACE` | Pinecone namespace (default: `xdc-docs-v1`) |
| `GROQ_API_KEY` | Groq API key |
| `GROQ_MODEL` | Groq model (default: `llama-3.1-8b-instant`) |
| `RATE_LIMIT_PER_HOUR` | Chat requests per user per hour (default: `10`) |
| `RAG_CORS_ORIGIN` | Allowed CORS origin for production |

## Re-index docs

After docs change, update the vector index:

```sh
cd rag
npm run ingest
```

This is also run automatically by `.github/workflows/rag-index.yml` when docs in `website/docs/**` change.

## Deploy

Use Render Blueprint to deploy both the documentation site and the RAG API:

1. Push `render.yaml` to GitHub.
2. In the Render dashboard, click **New +** → **Blueprint**.
3. Connect this repository.
4. After the services are created, add `PINECONE_API_KEY` and `GROQ_API_KEY` as secret environment variables for the `xdc-rag-api` service in the Render dashboard.
5. Update the `RAG_API_URL` environment variable for the `xdc-docs-site` service to point to the deployed RAG API URL if it differs from the default.

> The static docs site is built with `npm run build` from the `website/` directory and served from `website/build`. Pull request previews are enabled.

## License

Copyright (c) 2024 XDC Network
