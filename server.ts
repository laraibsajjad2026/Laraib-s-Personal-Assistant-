import 'dotenv/config';
import express from 'express';
import type {Request, Response, NextFunction} from 'express';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const MAX_MESSAGE_LENGTH = 1000;
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const UPSTREAM_TIMEOUT_MS = 25_000;
const MCP_PROTOCOL_VERSION = '2025-03-26';

type ChatMode = 'mcp' | 'webhook' | 'demo';

interface RateEntry {
  timestamps: number[];
}

interface McpTool {
  name: string;
  description?: string;
  inputSchema?: {
    type?: string;
    properties?: Record<string, unknown>;
    required?: string[];
  };
}

interface McpJsonRpcResponse {
  jsonrpc?: string;
  id?: number | string | null;
  result?: Record<string, unknown>;
  error?: {code?: number; message?: string};
}

interface McpSessionCache {
  endpoint: string;
  sessionId: string | null;
  tools: McpTool[];
  initializedAt: number;
}

const rateBuckets = new Map<string, RateEntry>();
let mcpCache: McpSessionCache | null = null;
let mcpLastFailureAt = 0;
let rpcIdCounter = 1;

function pruneRateBuckets(now: number): void {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  for (const [ip, entry] of rateBuckets.entries()) {
    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);
    if (entry.timestamps.length === 0) {
      rateBuckets.delete(ip);
    }
  }
}

setInterval(() => pruneRateBuckets(Date.now()), RATE_LIMIT_WINDOW_MS).unref();

function parseValidHttpUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function getMcpServerUrl(): string | null {
  return parseValidHttpUrl(process.env.N8N_MCP_SERVER_URL);
}

function getWebhookUrl(): string | null {
  return parseValidHttpUrl(process.env.N8N_CHAT_WEBHOOK_URL);
}

function getActiveMode(): ChatMode {
  if (getMcpServerUrl()) return 'mcp';
  if (getWebhookUrl()) return 'webhook';
  return 'demo';
}

function getClientIp(req: Request): string {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return String(ip).slice(0, 64);
}

function checkRateLimit(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const ip = getClientIp(req);
  const existing = rateBuckets.get(ip) ?? {timestamps: []};
  existing.timestamps = existing.timestamps.filter((t) => t > cutoff);

  if (existing.timestamps.length >= RATE_LIMIT_MAX) {
    const oldest = existing.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({
      error: `Too many requests. Please wait ${retryAfterSec} seconds before sending another message.`,
    });
    return;
  }

  existing.timestamps.push(now);
  rateBuckets.set(ip, existing);
  next();
}

function buildMcpHeaders(sessionId?: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  };
  const apiKey = process.env.N8N_MCP_API_KEY?.trim();
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  if (sessionId) {
    headers['mcp-session-id'] = sessionId;
  }
  return headers;
}

function parseJsonRpcPayload(rawText: string, contentType: string): McpJsonRpcResponse | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  if (contentType.includes('text/event-stream') || trimmed.startsWith('event:') || trimmed.startsWith('data:')) {
    const lines = trimmed.split(/\r?\n/);
    let lastData: McpJsonRpcResponse | null = null;
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(dataStr) as McpJsonRpcResponse;
        if (parsed && (parsed.result !== undefined || parsed.error !== undefined)) {
          lastData = parsed;
        }
      } catch {
        // Ignore non-JSON SSE heartbeat frames
      }
    }
    return lastData;
  }

  try {
    return JSON.parse(trimmed) as McpJsonRpcResponse;
  } catch {
    return null;
  }
}

async function sendMcpRequest(
  endpoint: string,
  method: string,
  params: Record<string, unknown>,
  sessionId?: string | null,
  signal?: AbortSignal
): Promise<{data: McpJsonRpcResponse | null; sessionId: string | null; status: number}> {
  const id = rpcIdCounter++;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: buildMcpHeaders(sessionId),
    body: JSON.stringify({
      jsonrpc: '2.0',
      id,
      method,
      params,
    }),
    signal,
  });

  const returnedSessionId = res.headers.get('mcp-session-id') || sessionId || null;
  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  return {
    data: parseJsonRpcPayload(text, contentType),
    sessionId: returnedSessionId,
    status: res.status,
  };
}

async function ensureMcpSession(endpoint: string, signal: AbortSignal): Promise<McpSessionCache> {
  const now = Date.now();
  if (mcpCache && mcpCache.endpoint === endpoint && now - mcpCache.initializedAt < 5 * 60_000 && mcpCache.tools.length > 0) {
    return mcpCache;
  }

  const initRes = await sendMcpRequest(
    endpoint,
    'initialize',
    {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: {name: 'laraib-portfolio', version: '1.0.0'},
    },
    null,
    signal
  );

  if (initRes.status >= 400) {
    throw new Error(`MCP initialize returned HTTP ${initRes.status}`);
  }
  if (initRes.data?.error) {
    throw new Error(`MCP initialize error: ${initRes.data.error.message || 'unknown'}`);
  }

  const sessionId = initRes.sessionId;

  // Send initialized notification (best-effort)
  await fetch(endpoint, {
    method: 'POST',
    headers: buildMcpHeaders(sessionId),
    body: JSON.stringify({jsonrpc: '2.0', method: 'notifications/initialized'}),
    signal,
  }).catch(() => undefined);

  const listRes = await sendMcpRequest(endpoint, 'tools/list', {}, sessionId, signal);
  const rawTools = (listRes.data?.result as {tools?: unknown} | undefined)?.tools;
  const tools: McpTool[] = Array.isArray(rawTools)
    ? rawTools
        .filter((t): t is McpTool => Boolean(t && typeof t === 'object' && typeof (t as McpTool).name === 'string'))
        .map((t) => ({
          name: t.name,
          description: typeof t.description === 'string' ? t.description : undefined,
          inputSchema: t.inputSchema,
        }))
    : [];

  mcpCache = {
    endpoint,
    sessionId: listRes.sessionId ?? sessionId,
    tools,
    initializedAt: now,
  };
  return mcpCache;
}

async function callN8nWebhook(
  webhookUrl: string,
  sessionId: string,
  message: string,
  signal: AbortSignal
): Promise<string> {
  const upstream = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/plain',
    },
    body: JSON.stringify({
      action: 'sendMessage',
      sessionId,
      chatInput: message,
    }),
    signal,
  });

  if (!upstream.ok) {
    throw new Error(`n8n webhook returned HTTP ${upstream.status}`);
  }

  const contentType = upstream.headers.get('content-type') || '';
  let parsedBody: unknown;

  if (contentType.includes('application/json')) {
    parsedBody = await upstream.json();
  } else {
    const text = await upstream.text();
    try {
      parsedBody = JSON.parse(text);
    } catch {
      parsedBody = text;
    }
  }

  const output = extractReplyText(parsedBody);
  if (!output) {
    throw new Error('n8n webhook returned an empty response');
  }
  return output;
}

function selectBestMcpTool(tools: McpTool[]): McpTool | null {
  if (tools.length === 0) return null;
  const preferred = process.env.N8N_MCP_TOOL_NAME?.trim();
  if (preferred) {
    const exact = tools.find((t) => t.name === preferred);
    if (exact) return exact;
  }
  const scored = tools.find((t) =>
    /chat|ask|assistant|agent|message|portfolio|laraib|query/i.test(`${t.name} ${t.description ?? ''}`)
  );
  return scored ?? tools[0];
}

function buildMcpToolArgs(tool: McpTool, sessionId: string, message: string): Record<string, unknown> {
  const props = tool.inputSchema?.properties;
  if (!props || typeof props !== 'object') {
    return {sessionId, message, chatInput: message};
  }
  const keys = Object.keys(props);
  const args: Record<string, unknown> = {};

  for (const key of keys) {
    const lower = key.toLowerCase();
    if (lower.includes('session')) {
      args[key] = sessionId;
    } else if (
      lower.includes('chatinput') ||
      lower.includes('message') ||
      lower.includes('query') ||
      lower.includes('prompt') ||
      lower.includes('question') ||
      lower === 'input' ||
      lower === 'text'
    ) {
      args[key] = message;
    }
  }

  if (Object.keys(args).length === 0) {
    const firstKey = keys[0];
    if (firstKey) {
      args[firstKey] = message;
    } else {
      args.chatInput = message;
      args.sessionId = sessionId;
    }
  }
  return args;
}

function extractReplyText(payload: unknown): string | null {
  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    if (!trimmed) return null;
    try {
      const maybeJson = JSON.parse(trimmed) as unknown;
      if (maybeJson && typeof maybeJson === 'object') {
        const nested = extractReplyText(maybeJson);
        if (nested) return nested;
      }
    } catch {
      // Plain text reply
    }
    return trimmed;
  }
  if (Array.isArray(payload) && payload.length > 0) {
    const textParts = payload
      .map((item) => {
        if (item && typeof item === 'object') {
          const rec = item as Record<string, unknown>;
          if (rec.type === 'text' && typeof rec.text === 'string') {
            return extractReplyText(rec.text) ?? rec.text.trim();
          }
          return extractReplyText(rec);
        }
        return extractReplyText(item);
      })
      .filter((part): part is string => Boolean(part && part.length > 0));
    return textParts.length > 0 ? textParts.join('\n\n') : null;
  }
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.content)) {
      const fromContent = extractReplyText(record.content);
      if (fromContent) return fromContent;
    }
    if (record.structuredContent) {
      const fromStructured = extractReplyText(record.structuredContent);
      if (fromStructured) return fromStructured;
    }
    const candidate = record.output ?? record.response ?? record.answer ?? record.text ?? record.message;
    if (candidate !== undefined) {
      return extractReplyText(candidate);
    }
  }
  return null;
}

async function callMcpChat(
  endpoint: string,
  sessionId: string,
  message: string,
  signal: AbortSignal
): Promise<{output: string; toolUsed: string}> {
  const session = await ensureMcpSession(endpoint, signal);
  const tool = selectBestMcpTool(session.tools);
  const toolName = tool?.name || process.env.N8N_MCP_TOOL_NAME?.trim() || 'chat';
  const toolArgs = tool ? buildMcpToolArgs(tool, sessionId, message) : {sessionId, message, chatInput: message};

  let callRes = await sendMcpRequest(
    endpoint,
    'tools/call',
    {
      name: toolName,
      arguments: toolArgs,
    },
    session.sessionId,
    signal
  );

  // Retry once if the MCP session expired on the n8n server
  if (callRes.status === 404 || callRes.status === 400) {
    mcpCache = null;
    const fresh = await ensureMcpSession(endpoint, signal);
    const freshTool = selectBestMcpTool(fresh.tools);
    const freshName = freshTool?.name || toolName;
    const freshArgs = freshTool
      ? buildMcpToolArgs(freshTool, sessionId, message)
      : {sessionId, message, chatInput: message};
    callRes = await sendMcpRequest(
      endpoint,
      'tools/call',
      {name: freshName, arguments: freshArgs},
      fresh.sessionId,
      signal
    );
  }

  if (callRes.status >= 400) {
    throw new Error(`MCP tool call failed with status ${callRes.status}`);
  }
  if (callRes.data?.error) {
    throw new Error(callRes.data.error.message || 'MCP server returned an error.');
  }

  const output = extractReplyText(callRes.data?.result);
  if (!output) {
    throw new Error('MCP server returned an empty response.');
  }
  return {output, toolUsed: toolName};
}

function isUrduScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function buildDemoReply(message: string): string {
  const lower = message.toLowerCase();
  const hasUrdu = isUrduScript(message);
  const isRomanUrdu =
    /\b(kya|hai|hain|kaise|kaisi|batao|bataen|kaun|skill|maharat|project|rabta|contact|certificate|award|shukriya|salam|assalam|aoa|uska|unki|unke|mein|se|aur|par|karo|mile|mcp|n8n)\b/.test(
      lower
    );

  if (lower.includes('mcp') || lower.includes('n8n') || lower.includes('connect')) {
    if (isRomanUrdu) {
      return 'Backend **n8n MCP (Model Context Protocol)** ke sath connect hone ke liye ready hai!\n- Apne n8n **MCP Server Trigger** URL ko Secrets panel mein `N8N_MCP_SERVER_URL` ke naam se add karein.\n- Agar auth enabled hai to `N8N_MCP_API_KEY` bhi add kar dein.\n- Connect hote hi chatbot live **MCP Live** badge aur discovered n8n tools show karega.';
    }
    return 'The backend is ready to connect directly to **n8n via MCP (Model Context Protocol)**!\n- Add your n8n **MCP Server Trigger** URL as `N8N_MCP_SERVER_URL` in Settings → Secrets.\n- Optionally add `N8N_MCP_API_KEY` (Bearer auth) and `N8N_MCP_TOOL_NAME`.\n- Once connected, the badge switches to **MCP Live** and automatically calls your n8n agent tool.';
  }

  if (lower.includes('skill') || lower.includes('stack') || lower.includes('tech') || lower.includes('language') || message.includes('مہارت') || message.includes('ہنر')) {
    if (hasUrdu) {
      return 'لاریب سجاد کی اہم مہارتیں یہ ہیں:\n- **AI / ML اور کمپیوٹر ویژن:** Python، Neural Networks، Supervised/Unsupervised Learning، Image Processing\n- **AI ایجنٹس اور آٹومیشن:** AI Agents، n8n Workflows، MCP، Model Training\n- **پروگرامنگ اور ویب:** C++، C#، JavaScript، Dart، x86 Assembly، React، Node.js\n- **موبائل اور کلاؤڈ:** Flutter، Firebase، Oracle Cloud، Oracle Database، MySQL، MongoDB\n- **ڈیزائن اور ٹولز:** Figma، Canva، Streamlit، Git/GitHub، Unity';
    }
    return `Here is a quick overview of Laraib's core skills:\n- **AI / ML & Computer Vision:** Python, Neural Networks, Supervised & Unsupervised Learning, Image Processing, Classification, Data Preprocessing\n- **AI Agents & Automation:** AI Agents, n8n Workflows, Model Training\n- **Programming:** Python, C++, C#, JavaScript, Dart, x86 Assembly (MASM)\n- **Web & Mobile:** HTML5, CSS3, React, Node.js, Responsive Design, Flutter, Firebase\n- **Cloud, DB & Tools:** Oracle Cloud/Database, MySQL, MongoDB, Git/GitHub, Figma, Canva, Streamlit, Unity`;
  }

  if (lower.includes('project') || lower.includes('portfolio') || lower.includes('safeband') || lower.includes('rag') || message.includes('پروجیکٹ') || message.includes('کام')) {
    if (hasUrdu) {
      return 'لاریب کے نمایاں پروجیکٹس میں شامل ہیں:\n- **AM I (SafeBand):** فائنل ایئر پروجیکٹ — ESP32-C3، BLE، Flutter، Firebase اور AI route-anomaly detection پر مبنی حفاظتی بینڈ\n- **Intelligent Client Assistant:** Python، NLP اور RAG پر مبنی چیٹ بوٹ\n- **ImagePro Analyzer:** Python، Streamlit اور Computer Vision کے ساتھ امیج کوالٹی اینالائزر\n- **CH BANK ATM:** x86 Assembly، C/C++ اور Win32 DLL سے بنایا گیا ATM سیمولیشن\n- **Bug Management System:** React، Node.js اور MongoDB فل اسٹیک ایپ';
    }
    return `Laraib has built **14 featured projects** across AI/ML, full-stack web, mobile hardware, and systems:\n- **AM I (SafeBand) – FYP:** Wearable SOS safety band with ESP32-C3, BLE, Flutter, Firebase & AI route-anomaly detection\n- **Intelligent Client Assistant:** RAG chatbot using Python, NLP & Retrieval-Augmented Generation\n- **ImagePro Analyzer:** AI image quality analyzer built with Python, Streamlit & Computer Vision\n- **Neural Network from Scratch & Heart Disease Classification:** Core ML work in Python\n- **Bug Management System:** Full-stack tracker with React, Node.js & MongoDB\n- **CH BANK ATM & Shortest Path Optimizer:** Low-level x86 Assembly / C++ systems work\n\nExplore the full filterable list in the **Selected Projects** section above!`;
  }

  if (lower.includes('certif') || lower.includes('course') || lower.includes('award') || lower.includes('prize') || lower.includes('win') || message.includes('سرٹیفکیٹ') || message.includes('ایوارڈ')) {
    return `Laraib holds **5 certifications** and multiple awards:\n- **Google UI/UX Design Certificate**\n- **Agile Development Certification**\n- **Web Designing Course** (3 months, Grade A+)\n- **E-Commerce Course** (3 months, Grade A+)\n- **AI Integration & Embedding Techniques Workshop** (3 days)\n\nRecent awards include **3rd Position** at the International Symposium 2026 Poster Presentation, **Winner** at Riphah University Arts Manifesto 2024, and an **Appreciation Letter** for leading the RWU admission campaign.`;
  }

  if (lower.includes('contact') || lower.includes('email') || lower.includes('hire') || lower.includes('intern') || lower.includes('linkedin') || lower.includes('github') || lower.includes('rabta') || message.includes('رابطہ')) {
    if (hasUrdu) {
      return 'آپ لاریب سے ان ذرائع سے رابطہ کر سکتے ہیں:\n- **ای میل:** [laraibsajjad1417@gmail.com](mailto:laraibsajjad1417@gmail.com)\n- **LinkedIn:** [linkedin.com/in/laraib-s-ls002005](https://www.linkedin.com/in/laraib-s-ls002005)\n- **GitHub:** [github.com/laraibsajjad2026](https://github.com/laraibsajjad2026)\n- **Portfolio:** [laraib-sajjad-dev.lovable.app](https://laraib-sajjad-dev.lovable.app/)';
    }
    return `Laraib is **open to internships and jobs**! Reach out here:\n- **Email:** [laraibsajjad1417@gmail.com](mailto:laraibsajjad1417@gmail.com)\n- **LinkedIn:** [linkedin.com/in/laraib-s-ls002005](https://www.linkedin.com/in/laraib-s-ls002005)\n- **GitHub:** [github.com/laraibsajjad2026](https://github.com/laraibsajjad2026)\n- **Portfolio:** [laraib-sajjad-dev.lovable.app](https://laraib-sajjad-dev.lovable.app/)`;
  }

  if (lower.includes('experience') || lower.includes('nust') || lower.includes('nstp') || lower.includes('rhombix') || lower.includes('leader')) {
    return `Laraib's experience and campus leadership include:\n- **Frontend Development, UI/UX Design & AI Intern** at **NSTP, NUST** (June – Present)\n- **Web Development Intern** at **Rhombix Technologies** (Mar–Apr 2026)\n- **President**, RWU Entrepreneurship & Innovation Society\n- **Lead**, International AI Symposium 2025 & 2026 and International Conference of Science & Social Sciences 2026\n- **Ambassador** for NUST Olympiad 2026, Air Nexus 2026, Good Will Kaniz Foundation & RWU Rising Pakistan 5.0`;
  }

  if (lower.includes('education') || lower.includes('university') || lower.includes('rwu') || lower.includes('pseb') || lower.includes('study')) {
    return `Laraib's education journey:\n- **BSCS** at **Rawalpindi Women University (RWU)** (2023 – 2027 expected)\n- **3-Month PSEB AI Course** (28 Nov 2026 – 28 Feb 2027), focused on practical AI/ML and AI agent engineering.`;
  }

  if (lower.includes('salam') || lower.includes('hello') || lower.includes('hi') || lower.includes('aoa') || message.includes('سلام')) {
    if (hasUrdu) {
      return 'وعلیکم السلام! میں لاریب سجاد کا ڈیمو AI اسسٹنٹ ہوں۔ آپ مجھ سے ان کی **مہارتوں**، **پروجیکٹس**، **سرٹیفکیٹس** یا **رابطے** کے بارے میں پوچھ سکتے ہیں۔';
    }
    if (isRomanUrdu) {
      return 'Wa Alaikum Assalam! Main Laraib Sajjad ka AI assistant hoon. Aap mujh se unki **skills**, **projects**, **certificates**, **experience**, ya **contact** details pooch sakte hain!';
    }
    return `Hello! I'm Laraib's AI assistant running in **Demo mode** (ready to connect via **n8n MCP**). Ask me about her **skills**, **projects**, **experience**, **certifications**, or **how to contact her**!`;
  }

  if (hasUrdu) {
    return 'لاریب سجاد راولپنڈی ویمن یونیورسٹی میں BSCS کی طالبہ اور AI/ML اور AI ایجنٹ انجینئرنگ کی شوقین ہیں۔ مزید جاننے کے لیے ان کی **مہارتوں**، **پروجیکٹس**، **سرٹیفکیٹس** یا **رابطے** کے بارے میں پوچھیں۔';
  }

  if (isRomanUrdu) {
    return 'Laraib Sajjad **Rawalpindi Women University** mein BSCS ki student hain aur **AI/ML & AI Agent Engineering** mein career bana rahi hain. Aap mujh se unki **skills**, **projects**, **certificates**, ya **MCP setup** ke bare mein pooch sakte hain!';
  }

  return `I'm running in **Demo mode** right now (add \`N8N_MCP_SERVER_URL\` or \`N8N_CHAT_WEBHOOK_URL\` in Secrets for live n8n responses). Try asking:\n- **What are Laraib's skills?**\n- **Tell me about her projects**\n- **What certificates does she have?**\n- **How can I contact her?**`;
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({limit: '16kb'}));

  app.get('/api/chat/status', (_req: Request, res: Response) => {
    const mcpUrl = getMcpServerUrl();
    const webhookUrl = getWebhookUrl();
    const mode: ChatMode =
      mcpCache && mcpCache.endpoint === mcpUrl
        ? 'mcp'
        : webhookUrl
          ? 'webhook'
          : mcpUrl
            ? 'mcp'
            : 'demo';
    res.json({
      demo: mode === 'demo',
      mode,
      mcpConfigured: Boolean(mcpUrl),
      tools: mcpCache ? mcpCache.tools.map((t) => ({name: t.name, description: t.description ?? ''})) : [],
    });
  });

  app.get('/api/mcp/status', async (_req: Request, res: Response) => {
    const mcpUrl = getMcpServerUrl();
    const webhookUrl = getWebhookUrl();
    if (!mcpUrl) {
      res.json({
        connected: false,
        mode: getActiveMode(),
        webhookAvailable: Boolean(webhookUrl),
        tools: [],
        message: 'Set N8N_MCP_SERVER_URL in Secrets to enable live n8n MCP connection.',
      });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12_000);
    try {
      const session = await ensureMcpSession(mcpUrl, controller.signal);
      res.json({
        connected: true,
        mode: 'mcp',
        webhookAvailable: Boolean(webhookUrl),
        toolCount: session.tools.length,
        tools: session.tools.map((t) => ({name: t.name, description: t.description ?? ''})),
      });
    } catch (err) {
      mcpCache = null;
      const reason = err instanceof Error ? err.message : 'Unknown error';
      res.status(502).json({
        connected: false,
        mode: webhookUrl ? 'webhook' : 'mcp',
        webhookAvailable: Boolean(webhookUrl),
        tools: [],
        reason,
        message: 'Could not reach the configured n8n MCP server. Check the URL and auth token.',
      });
    } finally {
      clearTimeout(timer);
    }
  });

  app.post('/api/chat', checkRateLimit, async (req: Request, res: Response) => {
    const body = req.body as unknown;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({error: 'Invalid request body.'});
      return;
    }

    const {sessionId, message} = body as {sessionId?: unknown; message?: unknown};

    if (typeof sessionId !== 'string' || !/^[a-zA-Z0-9_-]{8,128}$/.test(sessionId.trim())) {
      res.status(400).json({error: 'A valid sessionId is required.'});
      return;
    }

    if (typeof message !== 'string') {
      res.status(400).json({error: 'Message must be text.'});
      return;
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length === 0) {
      res.status(400).json({error: 'Please enter a message before sending.'});
      return;
    }

    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({
        error: `Message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
      });
      return;
    }

    const mcpUrl = getMcpServerUrl();
    const webhookUrl = getWebhookUrl();
    const shouldTryMcp = Boolean(mcpUrl) && (!webhookUrl || Date.now() - mcpLastFailureAt > 60_000);

    if (mcpUrl && shouldTryMcp) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
      try {
        const result = await callMcpChat(mcpUrl, sessionId.trim(), trimmedMessage, controller.signal);
        mcpLastFailureAt = 0;
        res.json({
          output: result.output,
          demo: false,
          mode: 'mcp',
          toolUsed: result.toolUsed,
        });
        return;
      } catch (error) {
        mcpLastFailureAt = Date.now();
        const reason = error instanceof Error ? error.message : 'unknown error';
        console.warn('[n8n-mcp] failed:', reason);

        // If a working n8n Chat Webhook is also configured, fall back seamlessly.
        if (webhookUrl) {
          try {
            const output = await callN8nWebhook(webhookUrl, sessionId.trim(), trimmedMessage, controller.signal);
            res.json({output, demo: false, mode: 'webhook'});
            return;
          } catch (webhookErr) {
            console.warn('[n8n-webhook] fallback failed:', webhookErr instanceof Error ? webhookErr.message : 'unknown');
          }
        }

        // Compatibility: if the user placed an n8n Chat Trigger webhook URL in N8N_MCP_SERVER_URL, try it directly.
        try {
          const output = await callN8nWebhook(mcpUrl, sessionId.trim(), trimmedMessage, controller.signal);
          res.json({output, demo: false, mode: 'webhook'});
          return;
        } catch {
          // Return clean error below
        }

        const isTimeout = error instanceof Error && error.name === 'AbortError';
        res.status(isTimeout ? 504 : 502).json({
          error: isTimeout
            ? 'The n8n server took too long to respond. Please try again.'
            : 'Could not reach the n8n server right now. Please check that your workflow is Active and the URL is correct.',
        });
        return;
      } finally {
        clearTimeout(timer);
      }
    }

    if (!webhookUrl) {
      res.json({
        output: buildDemoReply(trimmedMessage),
        demo: true,
        mode: 'demo',
      });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

    try {
      const output = await callN8nWebhook(webhookUrl, sessionId.trim(), trimmedMessage, controller.signal);
      res.json({output, demo: false, mode: 'webhook'});
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === 'AbortError';
      res.status(isTimeout ? 504 : 502).json({
        error: isTimeout
          ? 'The assistant took too long to respond. Please try again.'
          : 'Could not reach the AI assistant right now. Please try again.',
      });
    } finally {
      clearTimeout(timer);
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({error: 'Not found'});
  });

  if (!IS_PRODUCTION) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Laraib Sajjad portfolio server listening on http://localhost:${PORT} (mode: ${getActiveMode()})`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
