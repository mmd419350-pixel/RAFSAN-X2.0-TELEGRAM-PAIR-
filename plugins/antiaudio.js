import fs from 'fs';
import path from 'path';
import { dataFile } from '../lib/paths.js';
import isAdmin from '../lib/isAdmin.js';

const FILE = dataFile('antiaudio.json');
const cache = new Map();
function load() {
    if (cache.has('all')) return cache.get('all');
    try {
        fs.mkdirSync(path.dirname(FILE), { recursive: true });
        if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, '{}');
        const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
        cache.set('all', data);
        return data;
    } catch { return {}; }
}
function save(data) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
    cache.set('all', data);
}
function unwrap(message) {
    let current = message?.message || message || {};
    for (let i = 0; i < 8 && current; i++) {
        if (current.audioMessage || current.documentMessage) return current;
        current = current.ephemeralMessage?.message || current.viewOnceMessage?.message ||
            current.viewOnceMessageV2?.message || current.editedMessage?.message || null;
    }
    return {};
}
function isAudio(message) {
    const content = unwrap(message);
    return Boolean(content.audioMessage ||
        (content.documentMessage && /^audio\//i.test(content.documentMessage.mimetype || '')));
}
export async function handleAntiAudio(sock, message, context = {}) {
    const chatId = context.chatId || message?.key?.remoteJid;
    if (!chatId?.endsWith('@g.us') || message?.key?.fromMe || !isAudio(message)) return false;
    const state = load();
    if (!state[chatId]?.enabled) return false;
    const senderId = message.key.participant || message.key.remoteJid;
    if (!senderId) return false;
    try {
        const admin = await isAdmin(sock, chatId, senderId, { force: true });
        if (admin?.isSenderAdmin) return false;
        if (!admin?.isBotAdmin) return false;
        await sock.sendMessage(chatId, { delete: message.key });
        await sock.sendMessage(chatId, {
            text: `⚠️ @${senderId.split('@')[0]} অডিও/ভয়েস পাঠানো নিষিদ্ধ। AntiAudio চালু আছে—আপনার মেসেজটি মুছে ফেলা হয়েছে।`,
            mentions: [senderId]
        });
        return true;
    } catch (error) {
        console.error('[ANTIAUDIO] delete/warning failed:', error?.message || error);
        return false;
    }
}
export default {
    command: 'antiaudio',
    aliases: ['aaudio', 'ata'],
    category: 'admin',
    description: 'Delete audio, music and voice messages in a group',
    usage: '.antiaudio on|off|status',
    groupOnly: true,
    adminOnly: true,
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const state = load();
        const action = String(args[0] || 'status').toLowerCase();
        if (!['on', 'off', 'status'].includes(action)) {
            return sock.sendMessage(chatId, { text: '🔊 Use `.antiaudio on`, `.antiaudio off` or `.antiaudio status`.' }, { quoted: message });
        }
        if (action === 'status') {
            return sock.sendMessage(chatId, { text: `🔊 *ANTIAUDIO:* ${state[chatId]?.enabled ? '🟢 ON' : '🔴 OFF'}` }, { quoted: message });
        }
        state[chatId] = { ...(state[chatId] || {}), enabled: action === 'on' };
        save(state);
        return sock.sendMessage(chatId, {
            text: `🔊 *ANTIAUDIO ${action === 'on' ? 'ON 🟢' : 'OFF 🔴'}*\n${action === 'on' ? 'Non-admin audio, music and voice messages will be deleted with a warning.' : 'Audio protection is disabled.'}`
        }, { quoted: message });
    }
};
