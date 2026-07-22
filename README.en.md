# Dual AI Chat

<p align="center">
  <a href="./README.md">中文</a> | <a href="./README.en.md">English</a>
</p>

## Overview

A dual-AI dialectic chat pattern where two roles debate and refine the user question before producing a synthesized answer.

## Features

- Cognito and Muse collaborate as distinct AI roles.
- Supports multi-step reasoning through separate model IDs for each role.
- Provides a collaborative note surface and modern chat UI.
- Works with OpenAI Chat Completions compatible backends.

## Quick Start

```bash
git clone https://github.com/yeahhe365/Dual-AI-Chat.git
cd Dual-AI-Chat/dual-ai-chat
npm install
npm run dev
```

Configure the OpenAI API base URL, API key, and model IDs later in the app settings.

## Docker Deployment

The Docker image builds the app in server-proxy mode. In this mode, the browser sends model IDs, prompts, endpoints, and image payloads only to the same-origin `/api/ai/generate` route. OpenAI-compatible requests are forwarded by the Node server inside the container, and upstream API keys are read from container environment variables.

```bash
cd Dual-AI-Chat/dual-ai-chat
docker compose up --build
```

Common environment variables:

| Variable | Purpose |
| :--- | :--- |
| `OPENAI_API_KEY`, `OPENAI_COMPAT_API_KEY`, or `OPENAI_COMPATIBLE_API_KEY` | Server-side key for OpenAI-compatible APIs; may be omitted for local endpoints like Ollama or LM Studio |
| `PROXY_MAX_BODY_BYTES` | Request body limit for the local proxy, defaults to 15 MB |

Example:

```bash
OPENAI_API_KEY="sk-..." docker compose up --build
```

For OpenAI-compatible services running on the host machine, use a Base URL such as `http://host.docker.internal:11434/v1` from inside the container.

Cloudflare Pages and normal static builds do not set `VITE_API_TRANSPORT`, so they keep the existing browser-direct behavior.

## Configuration

- Set OpenAI API base URL, API key, and model options through app settings.
- In Docker server-proxy mode, browser-side API key fields are hidden; configure API keys through container environment variables.

## Tech Stack

- React
- TypeScript
- Vite
- OpenAI Chat Completions compatible API

## Project Structure

- `dual-ai-chat/`: Vite app source, package scripts, and runtime configuration.

## Contributing

Issues and pull requests are welcome. Before submitting changes, review the existing structure and keep contributions focused and verifiable.

---

## Related Community

- [Linux.do](https://linux.do/): an active Chinese tech community focused on AI, software development, resource sharing, and frontier technology discussions. Its vision is "a new ideal community", and its community culture emphasizes sincerity, friendliness, unity, and professionalism.

## License

License information is available in the repository `LICENSE` file.
