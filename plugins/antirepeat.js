import store, { getCurrentSessionKey } from '../lib/lightweight_store.js';
import isAdmin from '../lib/isAdmin.js';

const recent = new Map();
const keyFor = (groupId) => `${getCurrentSessionKey()}::${groupId}`;
const normalizeText = (message) => {
  const m = message?.message || {};
  const body = m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || m.documentMessage?.caption || '';
  return String(body).normalize('NFKC').toLowerCase().replace(/https?:\/\/\S+/g, '<url>').replace(/\s+/g, ' ').trim();
};
async function readConfig() { return (await store.getSetting('global', 'antiRepeat')) || {}; }
async function writeConfig(value) { await store.saveSetting('global', 'antiRepeat', value); }

export async function handleAntiRepeat(sock, chatId, message, senderId, ownerOrSudo = false) {
  if (!chatId?.endsWith('@g.us') || message?.key?.fromMe || ownerOrSudo) return false;
  const config = await readConfig();
  const setting = config[chatId];
  if (!setting?.enabled) return false;
  const text = normalizeText(message);
  if (text.length < 5) return false;
  try {
    const admin = await isAdmin(sock, chatId, senderId);
    if (admin.isSenderAdmin || !admin.isBotAdmin) return false;
    const bucketKey = keyFor(chatId);
    if (!recent.has(bucketKey)) recent.set(bucketKey, new Map());
    const bucket = recent.get(bucketKey);
    const now = Date.now();
    for (const [k, item] of bucket) if (now - item.at > 15000) bucket.delete(k);
    const fingerprint = `${senderId}::${text}`;
    const previous = bucket.get(fingerprint);
    bucket.set(fingerprint, { at: now });
    if (!previous || now - previous.at > (Number(setting.windowSeconds) || 8) * 1000) return false;
    await sock.sendMessage(chatId, { delete: message.key });
    return true;
  } catch (error) {
    console.error('[ANTIREPEAT]', error?.message || error);
    return false;
  }
}

export default {
  command: 'antirepeat', aliases: ['repeatguard'], category: 'admin',
  description: 'Automatically remove repeated messages from the same member',
  usage: '.antirepeat <on|off|status|set seconds>', groupOnly: true, adminOnly: true, cooldown: 1000,
  async handler(sock, message, args, context) {
    const chatId = context.chatId || message.key.remoteJid;
    const config = await readConfig();
    const current = config[chatId] || { enabled: false, windowSeconds: 8 };
    const action = String(args[0] || '').toLowerCase();
    if (action === 'status') return sock.sendMessage(chatId, { text: `🔁 AntiRepeat: *${current.enabled ? 'ON ✅' : 'OFF ❌'}*\nWindow: *${current.windowSeconds || 8}s*` }, { quoted: message });
    if (action === 'set') {
      const seconds = Math.max(3, Math.min(30, Number(args[1]) || 8));
      config[chatId] = { ...current, windowSeconds: seconds };
    } else if (action === 'on' || action === 'off') {
      config[chatId] = { ...current, enabled: action === 'on' };
    } else {
      return sock.sendMessage(chatId, { text: '🔁 Use `.antirepeat on`, `.antirepeat off`, `.antirepeat status` or `.antirepeat set 8`.' }, { quoted: message });
    }
    await writeConfig(config);
    return sock.sendMessage(chatId, { text: `🔁 AntiRepeat updated: *${config[chatId].enabled ? 'ON' : 'OFF'}* | ${config[chatId].windowSeconds || 8}s` }, { quoted: message });
  }
};
