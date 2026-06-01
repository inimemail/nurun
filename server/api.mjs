import { createHash, pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_DIR = path.join(__dirname, "data");
const SESSION_COOKIE = "chat_ruan_sid";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const PASSWORD_ITERATIONS = 210000;
const PASSWORD_KEY_LENGTH = 32;
const AUTH_RATE_WINDOW_MS = 1000 * 60 * 10;
const AUTH_RATE_LIMIT = 30;
const OPENAI_PROXY_BODY_LIMIT = 80 * 1024 * 1024;

const authAttempts = new Map();
const activeImageRequests = new Map();

function nowIso() {
  return new Date().toISOString();
}

function sha256(value) {
  return createHash("sha256").update(String(value)).digest("hex");
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function cleanName(name, fallback = "") {
  return String(name || fallback || "").trim().replace(/\s+/g, " ").slice(0, 40);
}

function safeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    balanceCents: Number(user.balanceCents || 0),
    createdAt: user.createdAt
  };
}

function defaultSettings() {
  return {
    upstreamBaseUrl: "",
    upstreamApiKey: "",
    enabledModels: [
      { id: "gpt-image-2", name: "GPT Image 2", enabled: true },
      { id: "gpt-image-1.5", name: "GPT Image 1.5", enabled: true },
      { id: "gpt-image-1", name: "GPT Image 1", enabled: true }
    ],
    concurrency: {
      global: 2,
      perUser: 1
    },
    pricing: {
      enabled: false,
      currency: "CNY",
      perImageCents: {
        "1k": 0,
        "2k": 0,
        "4k": 0
      }
    }
  };
}

function normalizeStore(data = {}) {
  const settings = {
    ...defaultSettings(),
    ...(data.settings || {})
  };
  settings.enabledModels = Array.isArray(settings.enabledModels)
    ? settings.enabledModels.map((model) => ({
        id: String(model.id || "").trim(),
        name: String(model.name || model.id || "").trim(),
        enabled: model.enabled !== false
      })).filter((model) => model.id)
    : defaultSettings().enabledModels;
  settings.concurrency = {
    ...defaultSettings().concurrency,
    ...(settings.concurrency || {})
  };
  settings.pricing = {
    ...defaultSettings().pricing,
    ...(settings.pricing || {}),
    perImageCents: {
      ...defaultSettings().pricing.perImageCents,
      ...(settings.pricing?.perImageCents || {})
    }
  };

  return {
    ...defaultStore(),
    ...data,
    users: Array.isArray(data.users) ? data.users : [],
    sessions: Array.isArray(data.sessions) ? data.sessions : [],
    settings,
    redeemCodes: Array.isArray(data.redeemCodes) ? data.redeemCodes : [],
    balanceTransactions: Array.isArray(data.balanceTransactions) ? data.balanceTransactions : [],
    userStates: Array.isArray(data.userStates) ? data.userStates : [],
    imageTasks: Array.isArray(data.imageTasks) ? data.imageTasks : []
  };
}

function safeSettings(settings) {
  const normalized = normalizeStore({ settings }).settings;
  return {
    upstreamBaseUrl: normalized.upstreamBaseUrl,
    hasUpstreamApiKey: !!normalized.upstreamApiKey,
    enabledModels: normalized.enabledModels,
    concurrency: normalized.concurrency,
    pricing: normalized.pricing
  };
}

function safeRedeemCode(code, usersById = new Map()) {
  const usedUser = usersById.get(code.usedBy || "");
  const createdUser = usersById.get(code.createdBy || "");
  return {
    id: code.id,
    batchId: code.batchId || "",
    codePreview: code.codePreview,
    amountCents: Number(code.amountCents || 0),
    status: code.status || "active",
    note: code.note || "",
    createdAt: code.createdAt,
    usedAt: code.usedAt || "",
    usedBy: code.usedBy || "",
    usedByEmail: usedUser?.email || "",
    usedByName: usedUser?.name || "",
    createdBy: code.createdBy || "",
    createdByEmail: createdUser?.email || "",
    disabledAt: code.disabledAt || "",
    disabledBy: code.disabledBy || ""
  };
}

function safeImageTask(task, usersById = new Map()) {
  const user = usersById.get(task.userId);
  return {
    id: task.id,
    upstreamTaskId: task.upstreamTaskId || "",
    userId: task.userId,
    userEmail: user?.email || task.userEmail || "",
    userName: user?.name || task.userName || "",
    endpoint: task.endpoint || "",
    model: task.model || "",
    promptPreview: task.promptPreview || "",
    mode: task.mode || "generate",
    n: Number(task.n || 1),
    resolution: task.resolution || "",
    size: task.size || "",
    amountCents: Number(task.amountCents || 0),
    transactionId: task.transactionId || "",
    status: task.status || "created",
    httpStatus: Number(task.httpStatus || 0),
    error: task.error || "",
    createdAt: task.createdAt || "",
    updatedAt: task.updatedAt || ""
  };
}

function defaultStore() {
  return {
    version: 1,
    createdAt: nowIso(),
    users: [],
    sessions: [],
    settings: defaultSettings(),
    redeemCodes: [],
    balanceTransactions: [],
    userStates: [],
    imageTasks: []
  };
}

function parseCookies(header = "") {
  const cookies = new Map();
  for (const part of String(header || "").split(";")) {
    const index = part.indexOf("=");
    if (index <= 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key) cookies.set(key, decodeURIComponent(value));
  }
  return cookies;
}

function sendJson(res, statusCode, payload, headers = {}) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(payload));
}

function sendError(res, statusCode, message, code = "request_error") {
  sendJson(res, statusCode, { error: { message, code } });
}

function copyHeaderValue(value) {
  if (Array.isArray(value)) return value.join(", ");
  return value == null ? "" : String(value);
}

function readBody(req, limitBytes = 1024 * 64) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(Object.assign(new Error("Request body too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(Buffer.from(chunk));
    });
    req.on("end", () => resolve(chunks.length ? Buffer.concat(chunks).toString("utf8") : ""));
    req.on("error", reject);
  });
}

async function readJsonBody(req, limitBytes) {
  const contentType = String(req.headers["content-type"] || "").toLowerCase();
  if (req.method !== "GET" && contentType && !contentType.includes("application/json")) {
    const error = new Error("Content-Type must be application/json");
    error.statusCode = 415;
    throw error;
  }
  const text = await readBody(req, limitBytes);
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    const error = new Error("Invalid JSON body");
    error.statusCode = 400;
    throw error;
  }
}

function readRawBodyBuffer(req, limitBytes = OPENAI_PROXY_BODY_LIMIT) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(Object.assign(new Error("Request body too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(Buffer.from(chunk));
    });
    req.on("end", () => resolve(chunks.length ? Buffer.concat(chunks) : Buffer.alloc(0)));
    req.on("error", reject);
  });
}

function makeCookie(value, req, maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000)) {
  const proto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
  const secure = proto === "https" || process.env.NODE_ENV === "production";
  return [
    `${SESSION_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
    secure ? "Secure" : ""
  ]
    .filter(Boolean)
    .join("; ");
}

function clearCookie(req) {
  return makeCookie("", req, 0);
}

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const derived = pbkdf2Sync(String(password), salt, PASSWORD_ITERATIONS, PASSWORD_KEY_LENGTH, "sha256");
  return {
    salt,
    hash: derived.toString("hex"),
    iterations: PASSWORD_ITERATIONS
  };
}

function verifyPassword(password, user) {
  const salt = String(user.passwordSalt || "");
  const hash = Buffer.from(String(user.passwordHash || ""), "hex");
  if (!salt || hash.length !== PASSWORD_KEY_LENGTH) return false;
  const derived = pbkdf2Sync(
    String(password),
    salt,
    Number(user.passwordIterations || PASSWORD_ITERATIONS),
    PASSWORD_KEY_LENGTH,
    "sha256"
  );
  return timingSafeEqual(hash, derived);
}

function validatePassword(password) {
  const value = String(password || "");
  if (value.length < 8) return "密码至少 8 位";
  if (value.length > 128) return "密码太长";
  return "";
}

function validateEmail(email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "请输入有效邮箱";
  return "";
}

function getRequestIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket?.remoteAddress || "unknown";
}

function checkOrigin(req) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method || "GET")) return true;
  const origin = String(req.headers.origin || "");
  if (!origin) return true;
  const host = String(req.headers.host || "");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function checkAuthRateLimit(req) {
  const key = getRequestIp(req);
  const now = Date.now();
  const bucket = authAttempts.get(key) || [];
  const recent = bucket.filter((time) => now - time < AUTH_RATE_WINDOW_MS);
  recent.push(now);
  authAttempts.set(key, recent);
  return recent.length <= AUTH_RATE_LIMIT;
}

class SQLiteStore {
  constructor(dataDir = DEFAULT_DATA_DIR) {
    this.dataDir = dataDir;
    this.filePath = path.join(dataDir, "platform.sqlite");
    this.legacyJsonPath = path.join(dataDir, "platform.json");
    this.writeQueue = Promise.resolve();
    this.db = null;
  }

  async ensureDb() {
    await mkdir(this.dataDir, { recursive: true });
    if (this.db) return this.db;
    this.db = new Database(this.filePath);
    this.db.pragma("journal_mode = WAL");
    this.db.pragma("foreign_keys = ON");
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS settings (
        id TEXT PRIMARY KEY,
        json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        json TEXT NOT NULL,
        email TEXT,
        role TEXT,
        disabled INTEGER DEFAULT 0,
        created_at TEXT
      );
      CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users(email);
      CREATE TABLE IF NOT EXISTS auth_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        token_hash TEXT,
        expires_at TEXT,
        json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS auth_sessions_token_idx ON auth_sessions(token_hash);
      CREATE TABLE IF NOT EXISTS user_states (
        user_id TEXT PRIMARY KEY,
        updated_at TEXT,
        json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS redeem_codes (
        id TEXT PRIMARY KEY,
        code_hash TEXT,
        status TEXT,
        amount_cents INTEGER DEFAULT 0,
        created_at TEXT,
        json TEXT NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS redeem_codes_hash_idx ON redeem_codes(code_hash);
      CREATE TABLE IF NOT EXISTS balance_transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        type TEXT,
        amount_cents INTEGER DEFAULT 0,
        created_at TEXT,
        json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS balance_transactions_user_idx ON balance_transactions(user_id, created_at);
      CREATE TABLE IF NOT EXISTS image_tasks (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        upstream_task_id TEXT,
        status TEXT,
        created_at TEXT,
        updated_at TEXT,
        json TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS image_tasks_user_idx ON image_tasks(user_id, created_at);
      CREATE INDEX IF NOT EXISTS image_tasks_upstream_idx ON image_tasks(upstream_task_id);
    `);
    await this.migrateLegacyJsonIfNeeded();
    return this.db;
  }

  async migrateLegacyJsonIfNeeded() {
    const marker = this.db.prepare("SELECT json FROM settings WHERE id = ?").get("platform");
    const userCount = this.db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
    if (marker || userCount > 0) return;
    try {
      const text = await readFile(this.legacyJsonPath, "utf8");
      const data = JSON.parse(text);
      this.writeSync(normalizeStore(data));
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw error;
    }
  }

  parseRow(row) {
    if (!row?.json) return null;
    try {
      return JSON.parse(row.json);
    } catch {
      return null;
    }
  }

  allJson(table) {
    return this.db.prepare(`SELECT json FROM ${table}`).all().map((row) => this.parseRow(row)).filter(Boolean);
  }

  async read() {
    await this.ensureDb();
    const settings = this.parseRow(this.db.prepare("SELECT json FROM settings WHERE id = ?").get("platform"));
    return normalizeStore({
      settings: settings || defaultSettings(),
      users: this.allJson("users"),
      sessions: this.allJson("auth_sessions"),
      userStates: this.allJson("user_states"),
      redeemCodes: this.allJson("redeem_codes"),
      balanceTransactions: this.allJson("balance_transactions"),
      imageTasks: this.allJson("image_tasks")
    });
  }

  writeSync(input) {
    const data = normalizeStore(input);
    const writeMany = (table, rows, mapper) => {
      this.db.prepare(`DELETE FROM ${table}`).run();
      const insert = this.db.prepare(mapper.sql);
      for (const row of rows) insert.run(...mapper.values(row));
    };

    const tx = this.db.transaction(() => {
      this.db.prepare("DELETE FROM settings").run();
      this.db.prepare("INSERT INTO settings (id, json) VALUES (?, ?)").run(
        "platform",
        JSON.stringify(data.settings)
      );
      writeMany("users", data.users, {
        sql: "INSERT INTO users (id, json, email, role, disabled, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        values: (user) => [
          user.id,
          JSON.stringify(user),
          user.email || "",
          user.role || "user",
          user.disabled ? 1 : 0,
          user.createdAt || ""
        ]
      });
      writeMany("auth_sessions", data.sessions, {
        sql: "INSERT INTO auth_sessions (id, user_id, token_hash, expires_at, json) VALUES (?, ?, ?, ?, ?)",
        values: (session) => [
          session.id,
          session.userId || "",
          session.tokenHash || "",
          session.expiresAt || "",
          JSON.stringify(session)
        ]
      });
      writeMany("user_states", data.userStates, {
        sql: "INSERT INTO user_states (user_id, updated_at, json) VALUES (?, ?, ?)",
        values: (state) => [state.userId, state.updatedAt || "", JSON.stringify(state)]
      });
      writeMany("redeem_codes", data.redeemCodes, {
        sql: "INSERT INTO redeem_codes (id, code_hash, status, amount_cents, created_at, json) VALUES (?, ?, ?, ?, ?, ?)",
        values: (code) => [
          code.id,
          code.codeHash || "",
          code.status || "active",
          Number(code.amountCents || 0),
          code.createdAt || "",
          JSON.stringify(code)
        ]
      });
      writeMany("balance_transactions", data.balanceTransactions, {
        sql: "INSERT INTO balance_transactions (id, user_id, type, amount_cents, created_at, json) VALUES (?, ?, ?, ?, ?, ?)",
        values: (item) => [
          item.id,
          item.userId || "",
          item.type || "",
          Number(item.amountCents || 0),
          item.createdAt || "",
          JSON.stringify(item)
        ]
      });
      writeMany("image_tasks", data.imageTasks, {
        sql: "INSERT INTO image_tasks (id, user_id, upstream_task_id, status, created_at, updated_at, json) VALUES (?, ?, ?, ?, ?, ?, ?)",
        values: (task) => [
          task.id,
          task.userId || "",
          task.upstreamTaskId || "",
          task.status || "",
          task.createdAt || "",
          task.updatedAt || "",
          JSON.stringify(task)
        ]
      });
    });
    tx();
  }

  async write(data) {
    await this.ensureDb();
    this.writeQueue = this.writeQueue.then(() => this.writeSync(data));
    return this.writeQueue;
  }

  async update(mutator) {
    const data = await this.read();
    const result = await mutator(data);
    await this.write(data);
    return result;
  }
}

async function getSessionUser(store, req) {
  const token = parseCookies(req.headers.cookie).get(SESSION_COOKIE);
  if (!token) return { user: null, session: null };
  const tokenHash = sha256(token);
  const data = await store.read();
  const session = data.sessions.find((item) => item.tokenHash === tokenHash);
  if (!session || Date.parse(session.expiresAt || "") <= Date.now()) return { user: null, session: null };
  const user = data.users.find((item) => item.id === session.userId);
  if (!user || user.disabled) return { user: null, session: null };
  return { user, session };
}

async function requireUser(store, req, res) {
  const { user } = await getSessionUser(store, req);
  if (!user) {
    sendError(res, 401, "请先登录", "unauthorized");
    return null;
  }
  return user;
}

async function requireAdmin(store, req, res) {
  const user = await requireUser(store, req, res);
  if (!user) return null;
  if (user.role !== "admin") {
    sendError(res, 403, "需要管理员权限", "forbidden");
    return null;
  }
  return user;
}

function normalizeRedeemCode(code) {
  return String(code || "").trim().replace(/\s+/g, "").toUpperCase();
}

function hashRedeemCode(code) {
  return sha256(normalizeRedeemCode(code));
}

function makeRedeemCode() {
  const token = randomBytes(9).toString("hex").toUpperCase();
  return `CHAT-${token.slice(0, 6)}-${token.slice(6, 12)}-${token.slice(12, 18)}`;
}

function toAmountCents(value, { allowNegative = false } = {}) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || !Number.isInteger(amount)) return null;
  if (allowNegative ? amount === 0 : amount <= 0) return null;
  return amount;
}

function publicTransaction(item) {
  return {
    id: item.id,
    userId: item.userId,
    type: item.type,
    amountCents: Number(item.amountCents || 0),
    balanceAfter: Number(item.balanceAfter || 0),
    remark: item.remark || "",
    createdAt: item.createdAt
  };
}

function activeImageGlobalCount() {
  let total = 0;
  for (const count of activeImageRequests.values()) total += count;
  return total;
}

function acquireImageSlot(settings, userId) {
  const concurrency = settings?.concurrency || {};
  const globalLimit = Math.max(1, Number(concurrency.global || 1));
  const perUserLimit = Math.max(1, Number(concurrency.perUser || 1));
  const userCount = activeImageRequests.get(userId) || 0;
  if (activeImageGlobalCount() >= globalLimit) {
    const error = new Error("平台当前生成任务较多，请稍后再试");
    error.statusCode = 429;
    error.code = "global_concurrency_limited";
    throw error;
  }
  if (userCount >= perUserLimit) {
    const error = new Error("你的生成任务已达到并发上限，请等待当前任务完成");
    error.statusCode = 429;
    error.code = "user_concurrency_limited";
    throw error;
  }
  activeImageRequests.set(userId, userCount + 1);
  return () => {
    const next = Math.max(0, (activeImageRequests.get(userId) || 1) - 1);
    if (next) activeImageRequests.set(userId, next);
    else activeImageRequests.delete(userId);
  };
}

function parseJsonBuffer(buffer) {
  if (!buffer?.length) return null;
  try {
    return JSON.parse(buffer.toString("utf8"));
  } catch {
    return null;
  }
}

function parseMultipartTextFields(buffer, contentType) {
  if (!buffer?.length) return {};
  const boundary = String(contentType || "").match(/boundary=([^;]+)/i)?.[1]?.replace(/^"|"$/g, "");
  if (!boundary) return {};
  const text = buffer.toString("utf8");
  const fields = {};
  const parts = text.split(`--${boundary}`);
  for (const part of parts) {
    const name = part.match(/content-disposition:[^\n]*name="([^"]+)"/i)?.[1];
    if (!name || /filename="/i.test(part)) continue;
    const separator = part.includes("\r\n\r\n") ? "\r\n\r\n" : "\n\n";
    const index = part.indexOf(separator);
    if (index < 0) continue;
    fields[name] = part
      .slice(index + separator.length)
      .replace(/\r?\n--$/, "")
      .trim();
  }
  return fields;
}

function textPreview(value, maxLength = 160) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function extractUpstreamTaskId(payload = {}) {
  return textPreview(payload.taskid || payload.task_id || payload.client_task_id || payload.id || "", 120);
}

function makeImageTaskDraft(user, payload = {}, endpoint = "", charge = {}) {
  const resolution = imageResolutionBucket(payload);
  return {
    id: `imgtask_${randomBytes(12).toString("hex")}`,
    upstreamTaskId: extractUpstreamTaskId(payload),
    userId: user.id,
    userEmail: user.email,
    userName: user.name,
    endpoint,
    model: textPreview(payload.model, 80),
    promptPreview: textPreview(payload.prompt),
    mode: endpoint.includes("/edits") ? "edit" : "generate",
    n: Math.max(1, Math.min(10, Number.parseInt(String(payload.n || 1), 10) || 1)),
    resolution,
    size: textPreview(payload.size || resolution, 40),
    amountCents: Number(charge.amountCents || 0),
    transactionId: charge.transactionId || "",
    status: "submitted",
    httpStatus: 0,
    error: "",
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

async function createImageTaskRecord(store, task) {
  if (!task) return null;
  await store.update((data) => {
    data.imageTasks.push(task);
    if (data.imageTasks.length > 5000) {
      data.imageTasks = data.imageTasks.slice(-5000);
    }
  });
  return task;
}

async function updateImageTaskRecord(store, taskId, patch = {}) {
  if (!taskId) return;
  await store.update((data) => {
    const task = data.imageTasks.find((item) => item.id === taskId);
    if (!task) return;
    Object.assign(task, patch, { updatedAt: nowIso() });
  });
}

async function updateImageTaskByUpstreamId(store, upstreamTaskId, patch = {}) {
  const normalized = textPreview(upstreamTaskId, 120);
  if (!normalized) return;
  await store.update((data) => {
    const task = [...data.imageTasks].reverse().find((item) => item.upstreamTaskId === normalized);
    if (!task) return;
    Object.assign(task, patch, { updatedAt: nowIso() });
  });
}

function parseMaybeJsonText(text) {
  try {
    return JSON.parse(String(text || ""));
  } catch {
    return null;
  }
}

function normalizeTaskStatus(status) {
  const value = String(status || "").toLowerCase();
  if (["success", "succeeded", "completed", "complete", "done"].includes(value)) return "success";
  if (["error", "failed", "failure", "cancelled", "canceled"].includes(value)) return "error";
  if (["queued", "running", "pending", "processing", "submitted"].includes(value)) return value;
  return value || "";
}

function extractTaskError(task) {
  const error = task?.error;
  if (typeof error === "string") return textPreview(error, 240);
  if (typeof error?.message === "string") return textPreview(error.message, 240);
  if (typeof task?.message === "string") return textPreview(task.message, 240);
  return "";
}

async function pipeUpstreamBody(upstream, res, captureLimit = 1024 * 1024) {
  if (!upstream.body) {
    res.end();
    return "";
  }
  const chunks = [];
  let captured = 0;
  for await (const chunk of upstream.body) {
    const buffer = Buffer.from(chunk);
    if (captured < captureLimit) {
      const remaining = captureLimit - captured;
      chunks.push(buffer.length > remaining ? buffer.subarray(0, remaining) : buffer);
      captured += Math.min(buffer.length, remaining);
    }
    res.write(buffer);
  }
  res.end();
  return Buffer.concat(chunks).toString("utf8");
}

function imageResolutionBucket(payload = {}) {
  const explicit = String(payload.resolution || "").trim().toLowerCase();
  if (["1k", "2k", "4k"].includes(explicit)) return explicit;
  const size = String(payload.size || "").trim().toLowerCase();
  const match = size.match(/^(\d{3,5})x(\d{3,5})$/);
  if (!match) return "1k";
  const maxSide = Math.max(Number(match[1]), Number(match[2]));
  if (maxSide >= 3500) return "4k";
  if (maxSide >= 1800) return "2k";
  return "1k";
}

function estimateImageChargeCents(settings, payload = {}) {
  const pricing = settings?.pricing || {};
  if (!pricing.enabled) return 0;
  const bucket = imageResolutionBucket(payload);
  const perImage = Math.max(0, Number(pricing.perImageCents?.[bucket] || 0));
  const count = Math.max(1, Math.min(10, Number.parseInt(String(payload.n || 1), 10) || 1));
  return perImage * count;
}

async function chargeImageRequest(store, userId, settings, payload) {
  const amountCents = estimateImageChargeCents(settings, payload);
  if (amountCents <= 0) return { amountCents: 0, transactionId: "" };
  return store.update((data) => {
    const user = data.users.find((item) => item.id === userId);
    if (!user || user.disabled) return { error: "账号不可用", statusCode: 401, code: "unauthorized" };
    if (Number(user.balanceCents || 0) < amountCents) {
      return { error: "余额不足，请先兑换充值", statusCode: 402, code: "insufficient_balance" };
    }
    const now = nowIso();
    user.balanceCents = Number(user.balanceCents || 0) - amountCents;
    user.updatedAt = now;
    const transaction = {
      id: `txn_${randomBytes(12).toString("hex")}`,
      userId: user.id,
      type: "image_charge",
      amountCents: -amountCents,
      balanceAfter: user.balanceCents,
      remark: `图片生成 ${imageResolutionBucket(payload).toUpperCase()}`,
      createdAt: now
    };
    data.balanceTransactions.push(transaction);
    return { amountCents, transactionId: transaction.id };
  });
}

async function refundImageRequest(store, userId, amountCents, sourceTransactionId, reason = "图片生成失败退款") {
  if (!amountCents || amountCents <= 0) return;
  await store.update((data) => {
    const user = data.users.find((item) => item.id === userId);
    if (!user) return;
    const now = nowIso();
    user.balanceCents = Number(user.balanceCents || 0) + amountCents;
    user.updatedAt = now;
    data.balanceTransactions.push({
      id: `txn_${randomBytes(12).toString("hex")}`,
      userId: user.id,
      type: "image_refund",
      amountCents,
      balanceAfter: user.balanceCents,
      remark: reason,
      sourceTransactionId,
      createdAt: now
    });
  });
}

function sanitizeClientConfig(config = {}) {
  const safe = config && typeof config === "object" ? { ...config } : {};
  safe.apiKey = "";
  if (safe.s3 && typeof safe.s3 === "object") {
    safe.s3 = {
      ...safe.s3,
      accessKeyId: "",
      secretAccessKey: "",
      sessionToken: ""
    };
  }
  return safe;
}

function sanitizeChatState(chatState = {}) {
  if (!chatState || typeof chatState !== "object") {
    return { currentSessionId: "", sessions: [] };
  }
  return {
    currentSessionId: String(chatState.currentSessionId || ""),
    sessions: Array.isArray(chatState.sessions) ? chatState.sessions : []
  };
}

async function handleRegister(store, req, res) {
  if (!checkAuthRateLimit(req)) return sendError(res, 429, "尝试次数过多，请稍后再试", "rate_limited");
  const body = await readJsonBody(req);
  const email = normalizeEmail(body.email);
  const password = String(body.password || "");
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  if (emailError || passwordError) return sendError(res, 400, emailError || passwordError, "invalid_input");

  const result = await store.update((data) => {
    if (data.users.some((user) => user.email === email)) {
      return { error: "这个邮箱已经注册" };
    }
    const passwordData = hashPassword(password);
    const createdAt = nowIso();
    const user = {
      id: `user_${randomBytes(12).toString("hex")}`,
      email,
      name: cleanName(body.name, email.split("@")[0]),
      role: data.users.length === 0 ? "admin" : "user",
      balanceCents: 0,
      disabled: false,
      passwordSalt: passwordData.salt,
      passwordHash: passwordData.hash,
      passwordIterations: passwordData.iterations,
      createdAt,
      updatedAt: createdAt
    };
    const token = randomBytes(32).toString("base64url");
    const session = {
      id: `sess_${randomBytes(12).toString("hex")}`,
      userId: user.id,
      tokenHash: sha256(token),
      createdAt,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
      ip: getRequestIp(req),
      userAgent: String(req.headers["user-agent"] || "").slice(0, 240)
    };
    data.users.push(user);
    data.sessions.push(session);
    return { user: safeUser(user), token };
  });

  if (result.error) return sendError(res, 409, result.error, "email_exists");
  return sendJson(res, 201, { user: result.user }, { "Set-Cookie": makeCookie(result.token, req) });
}

async function handleLogin(store, req, res) {
  if (!checkAuthRateLimit(req)) return sendError(res, 429, "尝试次数过多，请稍后再试", "rate_limited");
  const body = await readJsonBody(req);
  const email = normalizeEmail(body.email);
  const password = String(body.password || "");
  const data = await store.read();
  const user = data.users.find((item) => item.email === email);
  if (!user || user.disabled || !verifyPassword(password, user)) {
    return sendError(res, 401, "邮箱或密码不正确", "invalid_credentials");
  }

  const token = randomBytes(32).toString("base64url");
  const session = {
    id: `sess_${randomBytes(12).toString("hex")}`,
    userId: user.id,
    tokenHash: sha256(token),
    createdAt: nowIso(),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    ip: getRequestIp(req),
    userAgent: String(req.headers["user-agent"] || "").slice(0, 240)
  };
  data.sessions = data.sessions.filter((item) => Date.parse(item.expiresAt || "") > Date.now());
  data.sessions.push(session);
  await store.write(data);
  return sendJson(res, 200, { user: safeUser(user) }, { "Set-Cookie": makeCookie(token, req) });
}

async function handleLogout(store, req, res) {
  const token = parseCookies(req.headers.cookie).get(SESSION_COOKIE);
  if (token) {
    const tokenHash = sha256(token);
    await store.update((data) => {
      data.sessions = data.sessions.filter((session) => session.tokenHash !== tokenHash);
    });
  }
  return sendJson(res, 200, { ok: true }, { "Set-Cookie": clearCookie(req) });
}

async function handleMe(store, req, res) {
  const { user } = await getSessionUser(store, req);
  return sendJson(res, 200, { user: safeUser(user) });
}

async function handlePlatformConfig(store, req, res) {
  const user = await requireUser(store, req, res);
  if (!user) return;
  const data = await store.read();
  const settings = normalizeStore(data).settings;
  return sendJson(res, 200, {
    apiRoot: "/api/openai/v1",
    models: settings.enabledModels.filter((model) => model.enabled !== false),
    concurrency: settings.concurrency
  });
}

async function handleUserStateGet(store, req, res) {
  const user = await requireUser(store, req, res);
  if (!user) return;
  const data = await store.read();
  const state = data.userStates.find((item) => item.userId === user.id);
  return sendJson(res, 200, {
    state: state
      ? {
          config: state.config || {},
          chatState: state.chatState || { currentSessionId: "", sessions: [] },
          locale: state.locale === "en" ? "en" : "zh",
          updatedAt: state.updatedAt || ""
        }
      : null
  });
}

async function handleUserStatePut(store, req, res) {
  const user = await requireUser(store, req, res);
  if (!user) return;
  const body = await readJsonBody(req, 80 * 1024 * 1024);
  const locale = body.locale === "en" ? "en" : "zh";
  const result = await store.update((data) => {
    const now = nowIso();
    const state = {
      userId: user.id,
      config: sanitizeClientConfig(body.config),
      chatState: sanitizeChatState(body.chatState),
      locale,
      updatedAt: now
    };
    const index = data.userStates.findIndex((item) => item.userId === user.id);
    if (index >= 0) data.userStates[index] = state;
    else data.userStates.push(state);
    return { updatedAt: now };
  });
  return sendJson(res, 200, { ok: true, ...result });
}

async function handleOpenAiProxy(store, req, res, url) {
  const user = await requireUser(store, req, res);
  if (!user) return;
  const data = await store.read();
  const settings = normalizeStore(data).settings;
  const apiRoot = String(settings.upstreamBaseUrl || "").trim().replace(/\/$/, "");
  const apiKey = String(settings.upstreamApiKey || "").trim();
  if (!apiRoot || !apiKey) {
    return sendError(res, 503, "管理员还没有配置上游接口", "upstream_not_configured");
  }

  const upstreamPath = url.pathname.replace(/^\/api\/openai\/v1/, "") || "/";
  const upstreamUrl = `${apiRoot}${upstreamPath}${url.search || ""}`;
  const hasRequestBody = !["GET", "HEAD"].includes(req.method || "GET");
  const bodyBuffer = hasRequestBody ? await readRawBodyBuffer(req) : null;
  const isImageTaskPoll = req.method === "GET" && upstreamPath === "/image-tasks";
  const isImageSubmit =
    req.method === "POST" && ["/images/generations", "/images/edits"].includes(upstreamPath);
  const requestContentType = String(req.headers["content-type"] || "").toLowerCase();
  const imagePayload = requestContentType.includes("application/json")
    ? parseJsonBuffer(bodyBuffer)
    : requestContentType.includes("multipart/form-data")
      ? parseMultipartTextFields(bodyBuffer, req.headers["content-type"])
      : {};
  let releaseImageSlot = null;
  let charge = { amountCents: 0, transactionId: "" };
  let localImageTaskId = "";
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    const lower = key.toLowerCase();
    if (
      [
        "host",
        "connection",
        "content-length",
        "cookie",
        "origin",
        "referer",
        "authorization",
        "x-target-url",
        "accept-encoding"
      ].includes(lower)
    ) {
      continue;
    }
    const copied = copyHeaderValue(value);
    if (copied) headers.set(key, copied);
  }
  headers.set("Authorization", `Bearer ${apiKey}`);

  const requestInit = {
    method: req.method,
    headers
  };
  if (hasRequestBody) {
    requestInit.body = bodyBuffer;
  }

  try {
    if (isImageSubmit) {
      releaseImageSlot = acquireImageSlot(settings, user.id);
      charge = await chargeImageRequest(store, user.id, settings, imagePayload || {});
      if (charge.error) {
        releaseImageSlot?.();
        releaseImageSlot = null;
        return sendError(res, charge.statusCode || 400, charge.error, charge.code || "billing_error");
      }
      const imageTask = await createImageTaskRecord(
        store,
        makeImageTaskDraft(user, imagePayload || {}, upstreamPath, charge)
      );
      localImageTaskId = imageTask?.id || "";
    }

    const upstream = await fetch(upstreamUrl, requestInit);
    if (isImageSubmit && !upstream.ok) {
      await refundImageRequest(store, user.id, charge.amountCents, charge.transactionId);
      await updateImageTaskRecord(store, localImageTaskId, {
        status: "error",
        httpStatus: upstream.status,
        error: `HTTP ${upstream.status}`
      });
    }

    res.statusCode = upstream.status;
    for (const [key, value] of upstream.headers.entries()) {
      const lower = key.toLowerCase();
      if (["content-encoding", "content-length", "transfer-encoding", "connection"].includes(lower)) continue;
      res.setHeader(key, value);
    }
    res.setHeader("Cache-Control", "no-store");

    const capturedText = await pipeUpstreamBody(upstream, res);
    if (isImageSubmit && upstream.ok) {
      const capturedJson = parseMaybeJsonText(capturedText);
      const upstreamTaskId = extractUpstreamTaskId(capturedJson || imagePayload || {});
      await updateImageTaskRecord(store, localImageTaskId, {
        status: normalizeTaskStatus(capturedJson?.status) || (upstream.status === 202 ? "queued" : "success"),
        httpStatus: upstream.status,
        upstreamTaskId: upstreamTaskId || extractUpstreamTaskId(imagePayload || ""),
        error: extractTaskError(capturedJson)
      });
    }
    if (isImageTaskPoll && upstream.ok) {
      const capturedJson = parseMaybeJsonText(capturedText);
      const candidates = Array.isArray(capturedJson?.data)
        ? capturedJson.data
        : capturedJson?.data && typeof capturedJson.data === "object"
          ? [capturedJson.data]
        : Array.isArray(capturedJson?.tasks)
          ? capturedJson.tasks
          : Array.isArray(capturedJson)
            ? capturedJson
          : capturedJson?.id
            ? [capturedJson]
            : [];
      for (const task of candidates) {
        await updateImageTaskByUpstreamId(store, task.id, {
          status: normalizeTaskStatus(task.status) || "running",
          httpStatus: upstream.status,
          error: extractTaskError(task)
        });
      }
    }
  } catch (error) {
    if (isImageSubmit) {
      await refundImageRequest(store, user.id, charge.amountCents, charge.transactionId);
      await updateImageTaskRecord(store, localImageTaskId, {
        status: "error",
        error: textPreview(error.message || "upstream error", 240)
      });
    }
    if (!res.headersSent) {
      sendError(
        res,
        error.statusCode || 502,
        error.message || "上游接口转发失败",
        error.code || "upstream_error"
      );
      return;
    }
    res.destroy(error);
  } finally {
    releaseImageSlot?.();
  }
}

async function handleBalanceTransactions(store, req, res) {
  const user = await requireUser(store, req, res);
  if (!user) return;
  const data = await store.read();
  const transactions = data.balanceTransactions
    .filter((item) => item.userId === user.id)
    .slice(-80)
    .reverse()
    .map(publicTransaction);
  return sendJson(res, 200, { transactions });
}

async function handleRedeem(store, req, res) {
  const currentUser = await requireUser(store, req, res);
  if (!currentUser) return;
  const body = await readJsonBody(req);
  const codeHash = hashRedeemCode(body.code);
  if (!codeHash || normalizeRedeemCode(body.code).length < 8) {
    return sendError(res, 400, "请输入有效兑换码", "invalid_code");
  }

  const result = await store.update((data) => {
    const code = data.redeemCodes.find((item) => item.codeHash === codeHash);
    if (!code || code.status === "disabled") return { error: "兑换码不存在或已失效", code: "invalid_code" };
    if (code.status === "used") return { error: "兑换码已经使用过", code: "code_used" };
    const user = data.users.find((item) => item.id === currentUser.id);
    if (!user || user.disabled) return { error: "账号不可用", code: "unauthorized" };

    const now = nowIso();
    const amountCents = Number(code.amountCents || 0);
    user.balanceCents = Number(user.balanceCents || 0) + amountCents;
    user.updatedAt = now;
    code.status = "used";
    code.usedBy = user.id;
    code.usedAt = now;
    const transaction = {
      id: `txn_${randomBytes(12).toString("hex")}`,
      userId: user.id,
      type: "redeem",
      amountCents,
      balanceAfter: user.balanceCents,
      remark: `兑换码 ${code.codePreview || ""}`.trim(),
      createdAt: now
    };
    data.balanceTransactions.push(transaction);
    return { user: safeUser(user), transaction: publicTransaction(transaction) };
  });

  if (result.error) return sendError(res, result.code === "unauthorized" ? 401 : 400, result.error, result.code);
  return sendJson(res, 200, result);
}

async function handleAdminUsers(store, req, res) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const data = await store.read();
  return sendJson(res, 200, {
    users: data.users.map((user) => ({
      ...safeUser(user),
      disabled: !!user.disabled,
      updatedAt: user.updatedAt || user.createdAt
    }))
  });
}

async function handleAdminCreateUser(store, req, res) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const body = await readJsonBody(req);
  const email = normalizeEmail(body.email);
  const password = String(body.password || "");
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  if (emailError || passwordError) return sendError(res, 400, emailError || passwordError, "invalid_input");
  const initialBalanceCents = Math.max(0, Number.parseInt(String(body.balanceCents || 0), 10) || 0);

  const result = await store.update((data) => {
    if (data.users.some((user) => user.email === email)) {
      return { error: "这个邮箱已经注册", code: "email_exists" };
    }
    const passwordData = hashPassword(password);
    const now = nowIso();
    const user = {
      id: `user_${randomBytes(12).toString("hex")}`,
      email,
      name: cleanName(body.name, email.split("@")[0]),
      role: body.role === "admin" ? "admin" : "user",
      balanceCents: initialBalanceCents,
      disabled: false,
      passwordSalt: passwordData.salt,
      passwordHash: passwordData.hash,
      passwordIterations: passwordData.iterations,
      createdAt: now,
      updatedAt: now,
      createdBy: admin.id
    };
    data.users.push(user);
    if (initialBalanceCents > 0) {
      data.balanceTransactions.push({
        id: `txn_${randomBytes(12).toString("hex")}`,
        userId: user.id,
        type: "admin_initial",
        amountCents: initialBalanceCents,
        balanceAfter: initialBalanceCents,
        remark: "管理员创建账号初始余额",
        createdAt: now,
        operatorId: admin.id
      });
    }
    return { user: safeUser(user) };
  });

  if (result.error) return sendError(res, 409, result.error, result.code);
  return sendJson(res, 201, result);
}

async function handleAdminUserStatus(store, req, res, userId) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const body = await readJsonBody(req);
  const disabled = !!body.disabled;
  if (userId === admin.id && disabled) {
    return sendError(res, 400, "不能禁用当前登录的管理员账号", "cannot_disable_self");
  }

  const result = await store.update((data) => {
    const user = data.users.find((item) => item.id === userId);
    if (!user) return { error: "用户不存在", code: "user_not_found" };
    user.disabled = disabled;
    user.updatedAt = nowIso();
    if (disabled) {
      data.sessions = data.sessions.filter((session) => session.userId !== user.id);
    }
    return { user: safeUser(user) };
  });

  if (result.error) return sendError(res, 404, result.error, result.code);
  return sendJson(res, 200, result);
}

async function handleAdminUserBalance(store, req, res, userId) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const body = await readJsonBody(req);
  const amountCents = toAmountCents(body.amountCents, { allowNegative: true });
  if (amountCents === null) return sendError(res, 400, "请输入有效金额", "invalid_amount");

  const result = await store.update((data) => {
    const user = data.users.find((item) => item.id === userId);
    if (!user) return { error: "用户不存在", code: "user_not_found" };
    const nextBalance = Number(user.balanceCents || 0) + amountCents;
    if (nextBalance < 0) return { error: "余额不能小于 0", code: "balance_negative" };
    const now = nowIso();
    user.balanceCents = nextBalance;
    user.updatedAt = now;
    const transaction = {
      id: `txn_${randomBytes(12).toString("hex")}`,
      userId: user.id,
      type: "admin_adjust",
      amountCents,
      balanceAfter: user.balanceCents,
      remark: String(body.remark || "管理员调整").trim().slice(0, 120),
      createdAt: now,
      operatorId: admin.id
    };
    data.balanceTransactions.push(transaction);
    return { user: safeUser(user), transaction: publicTransaction(transaction) };
  });

  if (result.error) return sendError(res, 400, result.error, result.code);
  return sendJson(res, 200, result);
}

async function handleAdminSettingsGet(store, req, res) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const data = await store.read();
  return sendJson(res, 200, { settings: safeSettings(data.settings) });
}

async function handleAdminSettingsPut(store, req, res) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const body = await readJsonBody(req);
  const result = await store.update((data) => {
    const current = normalizeStore(data).settings;
    const next = {
      ...current,
      upstreamBaseUrl: String(body.upstreamBaseUrl || "").trim().replace(/\/$/, ""),
      enabledModels: Array.isArray(body.enabledModels)
        ? body.enabledModels.map((model) => ({
            id: String(model.id || "").trim(),
            name: String(model.name || model.id || "").trim(),
            enabled: model.enabled !== false
          })).filter((model) => model.id)
        : current.enabledModels,
      concurrency: {
        global: Math.max(1, Math.min(100, Number.parseInt(String(body.concurrency?.global || current.concurrency.global), 10) || 1)),
        perUser: Math.max(1, Math.min(20, Number.parseInt(String(body.concurrency?.perUser || current.concurrency.perUser), 10) || 1))
      },
      pricing: {
        enabled: !!body.pricing?.enabled,
        currency: "CNY",
        perImageCents: {
          "1k": Math.max(0, Number.parseInt(String(body.pricing?.perImageCents?.["1k"] || 0), 10) || 0),
          "2k": Math.max(0, Number.parseInt(String(body.pricing?.perImageCents?.["2k"] || 0), 10) || 0),
          "4k": Math.max(0, Number.parseInt(String(body.pricing?.perImageCents?.["4k"] || 0), 10) || 0)
        }
      }
    };
    if (typeof body.upstreamApiKey === "string" && body.upstreamApiKey.trim()) {
      next.upstreamApiKey = body.upstreamApiKey.trim();
    }
    data.settings = next;
    return { settings: safeSettings(next) };
  });
  return sendJson(res, 200, result);
}

async function handleAdminRedeemCodes(store, req, res, url) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const data = await store.read();
  const usersById = new Map(data.users.map((user) => [user.id, user]));
  const status = String(url.searchParams.get("status") || "").toLowerCase();
  const query = String(url.searchParams.get("q") || "").trim().toLowerCase();
  const batchId = String(url.searchParams.get("batchId") || "").trim();
  const limit = Math.max(1, Math.min(1000, Number.parseInt(url.searchParams.get("limit") || "200", 10) || 200));
  const codes = data.redeemCodes
    .filter((code) => (!status ? true : String(code.status || "active").toLowerCase() === status))
    .filter((code) => (!batchId ? true : code.batchId === batchId))
    .filter((code) => {
      if (!query) return true;
      const usedUser = usersById.get(code.usedBy || "");
      const haystack = [
        code.codePreview,
        code.note,
        code.batchId,
        code.status,
        usedUser?.email,
        usedUser?.name
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    })
    .slice(-limit)
    .reverse()
    .map((code) => safeRedeemCode(code, usersById));
  const stats = data.redeemCodes.reduce(
    (acc, code) => {
      const key = code.status || "active";
      acc[key] = (acc[key] || 0) + 1;
      acc.total += 1;
      return acc;
    },
    { total: 0, active: 0, used: 0, disabled: 0 }
  );
  return sendJson(res, 200, {
    codes,
    stats
  });
}

async function handleAdminImageTasks(store, req, res, url) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const data = await store.read();
  const usersById = new Map(data.users.map((user) => [user.id, user]));
  const status = String(url.searchParams.get("status") || "").toLowerCase();
  const userId = String(url.searchParams.get("userId") || "");
  const limit = Math.max(1, Math.min(500, Number.parseInt(url.searchParams.get("limit") || "120", 10) || 120));
  const tasks = data.imageTasks
    .filter((task) => (!status ? true : String(task.status || "").toLowerCase() === status))
    .filter((task) => (!userId ? true : task.userId === userId))
    .slice(-limit)
    .reverse()
    .map((task) => safeImageTask(task, usersById));
  return sendJson(res, 200, { tasks });
}

async function handleAdminCreateRedeemCodes(store, req, res) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const body = await readJsonBody(req);
  const amountCents = toAmountCents(body.amountCents);
  const count = Math.max(1, Math.min(100, Number.parseInt(String(body.count || 1), 10) || 1));
  if (amountCents === null) return sendError(res, 400, "请输入有效金额", "invalid_amount");

  const result = await store.update((data) => {
    const now = nowIso();
    const created = [];
    const existing = new Set(data.redeemCodes.map((item) => item.codeHash));
    const usersById = new Map(data.users.map((user) => [user.id, user]));
    const batchId = `batch_${randomBytes(8).toString("hex")}`;
    while (created.length < count) {
      const code = makeRedeemCode();
      const codeHash = hashRedeemCode(code);
      if (existing.has(codeHash)) continue;
      existing.add(codeHash);
      const item = {
        id: `code_${randomBytes(12).toString("hex")}`,
        batchId,
        codeHash,
        codePreview: `${code.slice(0, 9)}...${code.slice(-4)}`,
        amountCents,
        status: "active",
        note: String(body.note || "").trim().slice(0, 120),
        createdAt: now,
        createdBy: admin.id,
        usedBy: "",
        usedAt: ""
      };
      data.redeemCodes.push(item);
      created.push({ ...safeRedeemCode(item, usersById), code });
    }
    return { batchId, codes: created };
  });
  return sendJson(res, 201, result);
}

async function handleAdminDisableRedeemCode(store, req, res, codeId) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const result = await store.update((data) => {
    const code = data.redeemCodes.find((item) => item.id === codeId);
    if (!code) return { error: "兑换码不存在", code: "code_not_found" };
    if (code.status === "used") return { error: "已使用的兑换码不能禁用", code: "code_used" };
    code.status = "disabled";
    code.disabledBy = admin.id;
    code.disabledAt = nowIso();
    return { code: safeRedeemCode(code) };
  });
  if (result.error) return sendError(res, 400, result.error, result.code);
  return sendJson(res, 200, result);
}

async function handleAdminBulkDisableRedeemCodes(store, req, res) {
  const admin = await requireAdmin(store, req, res);
  if (!admin) return;
  const body = await readJsonBody(req);
  const ids = Array.isArray(body.ids) ? body.ids.map((id) => String(id || "")).filter(Boolean) : [];
  const batchId = String(body.batchId || "").trim();
  if (!ids.length && !batchId) {
    return sendError(res, 400, "请选择要禁用的兑换码", "empty_selection");
  }

  const result = await store.update((data) => {
    const now = nowIso();
    const idSet = new Set(ids);
    let disabledCount = 0;
    let skippedUsedCount = 0;
    for (const code of data.redeemCodes) {
      const matched = idSet.has(code.id) || (batchId && code.batchId === batchId);
      if (!matched) continue;
      if (code.status === "used") {
        skippedUsedCount += 1;
        continue;
      }
      if (code.status === "disabled") continue;
      code.status = "disabled";
      code.disabledBy = admin.id;
      code.disabledAt = now;
      disabledCount += 1;
    }
    return { disabledCount, skippedUsedCount };
  });

  return sendJson(res, 200, result);
}

export function createApiMiddleware(options = {}) {
  const store = new SQLiteStore(options.dataDir || process.env.CHAT_RUAN_DATA_DIR || DEFAULT_DATA_DIR);

  return async function apiMiddleware(req, res, next) {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (!url.pathname.startsWith("/api/")) {
      if (typeof next === "function") return next();
      return false;
    }

    try {
      if (!checkOrigin(req)) return sendError(res, 403, "Invalid request origin", "bad_origin");
      if (req.method === "GET" && url.pathname === "/api/health") {
        await store.read();
        return sendJson(res, 200, { ok: true, storage: "sqlite" });
      }
      if (req.method === "GET" && url.pathname === "/api/auth/me") {
        return handleMe(store, req, res);
      }
      if (req.method === "GET" && url.pathname === "/api/platform/config") {
        return handlePlatformConfig(store, req, res);
      }
      if (req.method === "GET" && url.pathname === "/api/user/state") {
        return handleUserStateGet(store, req, res);
      }
      if (req.method === "PUT" && url.pathname === "/api/user/state") {
        return handleUserStatePut(store, req, res);
      }
      if (url.pathname.startsWith("/api/openai/v1/") || url.pathname === "/api/openai/v1") {
        return handleOpenAiProxy(store, req, res, url);
      }
      if (req.method === "POST" && url.pathname === "/api/auth/register") {
        return handleRegister(store, req, res);
      }
      if (req.method === "POST" && url.pathname === "/api/auth/login") {
        return handleLogin(store, req, res);
      }
      if (req.method === "POST" && url.pathname === "/api/auth/logout") {
        return handleLogout(store, req, res);
      }
      if (req.method === "GET" && url.pathname === "/api/balance/transactions") {
        return handleBalanceTransactions(store, req, res);
      }
      if (req.method === "POST" && url.pathname === "/api/redeem") {
        return handleRedeem(store, req, res);
      }
      if (req.method === "GET" && url.pathname === "/api/admin/users") {
        return handleAdminUsers(store, req, res);
      }
      if (req.method === "POST" && url.pathname === "/api/admin/users") {
        return handleAdminCreateUser(store, req, res);
      }
      const adminUserBalanceMatch = url.pathname.match(/^\/api\/admin\/users\/([^/]+)\/balance$/);
      if (req.method === "POST" && adminUserBalanceMatch) {
        return handleAdminUserBalance(store, req, res, decodeURIComponent(adminUserBalanceMatch[1]));
      }
      const adminUserStatusMatch = url.pathname.match(/^\/api\/admin\/users\/([^/]+)\/status$/);
      if (req.method === "POST" && adminUserStatusMatch) {
        return handleAdminUserStatus(store, req, res, decodeURIComponent(adminUserStatusMatch[1]));
      }
      if (req.method === "GET" && url.pathname === "/api/admin/settings") {
        return handleAdminSettingsGet(store, req, res);
      }
      if (req.method === "PUT" && url.pathname === "/api/admin/settings") {
        return handleAdminSettingsPut(store, req, res);
      }
      if (req.method === "GET" && url.pathname === "/api/admin/redeem-codes") {
        return handleAdminRedeemCodes(store, req, res, url);
      }
      if (req.method === "GET" && url.pathname === "/api/admin/image-tasks") {
        return handleAdminImageTasks(store, req, res, url);
      }
      if (req.method === "POST" && url.pathname === "/api/admin/redeem-codes") {
        return handleAdminCreateRedeemCodes(store, req, res);
      }
      if (req.method === "POST" && url.pathname === "/api/admin/redeem-codes/bulk-disable") {
        return handleAdminBulkDisableRedeemCodes(store, req, res);
      }
      const adminRedeemDisableMatch = url.pathname.match(/^\/api\/admin\/redeem-codes\/([^/]+)\/disable$/);
      if (req.method === "POST" && adminRedeemDisableMatch) {
        return handleAdminDisableRedeemCode(store, req, res, decodeURIComponent(adminRedeemDisableMatch[1]));
      }
      return sendError(res, 404, "API route not found", "not_found");
    } catch (error) {
      return sendError(res, error.statusCode || 500, error.message || "Server error", "server_error");
    }
  };
}
