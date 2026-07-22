# Dual AI Chat App

This directory contains the Vite application for Dual AI Chat. For the main project overview and usage guide, see `../README.md`.

## Local Development

```bash
npm install
npm run dev
```

Configure your OpenAI API base URL, key, and model IDs in the app settings after startup.

## Build

```bash
npm run build
```

## Docker

Docker builds with `VITE_API_TRANSPORT=server-proxy`, so browser API calls go to the local Node proxy at `/api/ai/generate`.

```bash
docker compose up --build
```

Configure upstream keys through container environment variables:

- `OPENAI_API_KEY`, `OPENAI_COMPAT_API_KEY`, or `OPENAI_COMPATIBLE_API_KEY`

In Docker server-proxy builds, browser-side API key fields are hidden; configure upstream credentials with the container environment variables above.

Static and Cloudflare deployments should leave `VITE_API_TRANSPORT` unset to keep browser-direct API calls.
