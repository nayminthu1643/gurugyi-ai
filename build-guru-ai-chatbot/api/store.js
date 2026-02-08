import fs from 'fs';
import path from 'path';
import os from 'os';

const isVercel = process.env.VERCEL === '1';
const DATA_DIR = isVercel ? os.tmpdir() : process.cwd();
const CONFIG_FILE = path.join(DATA_DIR, 'guru_config.json');
const HISTORY_FILE = path.join(DATA_DIR, 'guru_history.json');
const BLOCKED_FILE = path.join(DATA_DIR, 'guru_blocked.json');

// Default Config
const defaultConfig = {
  systemPrompt: "You are 'ဂုရုကြီး' (Guru Gyi), a wise, futuristic, and helpful AI assistant. You are knowledgeable, polite, and efficient. You answer in a clear, concise format. You can speak English and Burmese (Myanmar) fluently.",
  apiKey: process.env.GEMINI_API_KEY || "AIzaSyD4Oy1xsejCE7GQ16x5u0K6tQgBONIz-i0", 
  adminPassword: "King@1234" 
};

// Initialize files if they don't exist
function init() {
  if (!fs.existsSync(CONFIG_FILE)) {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(defaultConfig, null, 2));
  } else {
    // Merge with defaults in case of missing keys (like if file existed from previous run)
    try {
        const current = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
        let changed = false;
        if (!current.adminPassword) { current.adminPassword = defaultConfig.adminPassword; changed = true; }
        if (!current.apiKey && defaultConfig.apiKey) { current.apiKey = defaultConfig.apiKey; changed = true; }
        if (changed) fs.writeFileSync(CONFIG_FILE, JSON.stringify(current, null, 2));
    } catch(e) {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(defaultConfig, null, 2));
    }
  }
  
  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2));
  }
}

export function getConfig() {
  init();
  try {
    const data = fs.readFileSync(CONFIG_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return defaultConfig;
  }
}

export function updateConfig(newConfig) {
  init();
  const current = getConfig();
  const updated = { ...current, ...newConfig };
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2));
  return updated;
}

export function getHistory() {
  init();
  try {
    const data = fs.readFileSync(HISTORY_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function addHistory(entry) {
  init();
  const history = getHistory();
  history.push({ ...entry, timestamp: new Date().toISOString() });
  // Keep last 1000 messages
  if (history.length > 1000) history.shift();
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
}

export function clearHistory() {
  init();
  fs.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2));
}

export function getBlockedUsers() {
  init();
  if (!fs.existsSync(BLOCKED_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(BLOCKED_FILE, 'utf8'));
  } catch { return []; }
}

export function blockUser(ip) {
  init();
  const blocked = getBlockedUsers();
  if (!blocked.includes(ip)) {
    blocked.push(ip);
    fs.writeFileSync(BLOCKED_FILE, JSON.stringify(blocked, null, 2));
  }
}

export function unblockUser(ip) {
  init();
  const blocked = getBlockedUsers();
  const newBlocked = blocked.filter(i => i !== ip);
  fs.writeFileSync(BLOCKED_FILE, JSON.stringify(newBlocked, null, 2));
}

export function isBlocked(ip) {
  const blocked = getBlockedUsers();
  return blocked.includes(ip);
}
