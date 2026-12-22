import config from '../config.js';
import fs from 'fs';
import path from 'path';
import { requestPairing, unpairSession, getPairedSessions } from './cloneManager.js';

const TOKEN = (config.telegramBotToken || '').trim();
const TOKEN_PLACEHOLDER = 'PASTE_YOUR_BOTFATHER_TOKEN_HERE';
const OWNER_ID = String(config.telegramOwnerId || '').trim();
const API = TOKEN ? `https://api.telegram.org/bot${TOKEN}` : '';
const OWNER_LABEL = 'RAFSAN-X 2.0';
const ADMIN_LABEL = 'ADIL MEAW';
const GROUP_1 = 'https://t.me/+C2HaJVGB1pxjYzg1';
const GROUP_2 = 'https://t.me/+PGq0pf-gsVtkZGZl';
const CHANNEL = 'https://whatsapp.com/channel/0029VbEAzeGBKfi1KRoYGM36';
const CONNECT_IMAGE = path.join(process.cwd(), 'assets', 'telegram-connecting.jpg');
const CODE_IMAGE = path.join(process.cwd(), 'assets', 'telegram-pair-code.jpg');
let running = false;
let offset = 0;
const inFlight = new Set();

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const esc = (value) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const normalizeNumber = (value) => String(value || '').replace(/\D/g, '');
const validNumber = (n) => /^\d{8,15}$/.test(n);

async function telegram(method, body = {}) {
    if (!API || TOKEN === TOKEN_PLACEHOLDER) throw new Error('Telegram bot token is not configured.');
    const response = await fetch(`${API}/${method}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.description || `Telegram API ${response.status}`);
    return data.result;
}

async function send(chatId, text, extra = {}) {
    return telegram('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
}

function linkKeyboard(includeCopyCode = '') {
    const rows = [
        [
            { text: '👥 গ্রুপ ১ জয়েন', url: GROUP_1, style: 'success' },
            { text: '👥 গ্রুপ ২ জয়েন', url: GROUP_2, style: 'danger' }
        ],
        [{ text: '📢 WhatsApp Channel জয়েন', url: CHANNEL, style: 'primary' }]
    ];
    if (includeCopyCode) rows.unshift([{ text: '📋 Copy Pairing Code', copy_text: { text: includeCopyCode } }]);
    return { inline_keyboard: rows };
}

async function sendPhoto(chatId, imagePath, caption, replyMarkup) {
    if (!fs.existsSync(imagePath)) return send(chatId, caption, { reply_markup: replyMarkup });
    const form = new FormData();
    form.append('chat_id', String(chatId));
    form.append('photo', new Blob([fs.readFileSync(imagePath)], { type: 'image/jpeg' }), path.basename(imagePath));
    form.append('caption', caption);
    form.append('parse_mode', 'HTML');
    if (replyMarkup) form.append('reply_markup', JSON.stringify(replyMarkup));
    const response = await fetch(`${API}/sendPhoto`, { method: 'POST', body: form });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.description || `Telegram API ${response.status}`);
    return data.result;
}

async function setCommands() {
    await telegram('setMyCommands', {
        commands: [
            { command: 'start', description: 'Start the pairing bot' },
            { command: 'help', description: 'Show pairing instructions' },
            { command: 'pair', description: 'Generate a WhatsApp pairing code' },
            { command: 'status', description: 'Show pairing status (owner)' },
            { command: 'unpair', description: 'Unpair a WhatsApp session (owner)' }
        ]
    });
}

function allowedGroup(chat) { return chat?.type === 'group' || chat?.type === 'supergroup'; }
function owner(user) { return String(user?.id) === OWNER_ID; }
function usage() {
    return `╭━━〔 ⚡ <b>RAFSAN-X 2.0 PAIR BOT</b> 〕━━╮\n│\n│ <code>/pair 8801XXXXXXXXX</code>\n│\n│ 1️⃣ নিজের WhatsApp নম্বর country code সহ দিন।\n│ 2️⃣ তৈরি হওয়া Pairing Code কপি করুন।\n│ 3️⃣ WhatsApp → Linked Devices এ যান।\n│ 4️⃣ Link with phone number নির্বাচন করুন।\n│ 5️⃣ কোডটি লিখে ডিভাইস লিংক করুন।\n│\n│ 👑 OWNER: <b>${OWNER_LABEL}</b>\n│ 🛡️ ADMIN: <b>${ADMIN_LABEL}</b>\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;
}

async function handleMessage(message) {
    const chat = message.chat;
    const text = String(message.text || '').trim();
    if (!text || !allowedGroup(chat)) return;

    const pairMatch = text.match(/^\/pair(?:@\w+)?(?:\s+([+\d][\d\s-]{7,20}))?$/i);
    if (pairMatch) {
        const number = normalizeNumber(pairMatch[1]);
        if (!number) return send(chat.id, usage());
        if (!validNumber(number)) return send(chat.id, '❌ <b>Invalid number.</b>\nUse country code without <code>+</code>, spaces or dashes.');
        if (inFlight.has(number)) return send(chat.id, '⏳ This number is already being paired. Please wait for the current request.');

        inFlight.add(number);
        let pairCodeMessageId = null;
        let linkedBeforeCodeMessage = false;
        let linkNoticeSent = false;
        const sendLinkedNotice = async (linkedNumber, botName) => {
            if (linkNoticeSent) return;
            linkNoticeSent = true;
            if (pairCodeMessageId) {
                await telegram('deleteMessage', { chat_id: chat.id, message_id: pairCodeMessageId }).catch(() => {});
            } else {
                linkedBeforeCodeMessage = true;
            }
            await sendPhoto(chat.id, CONNECT_IMAGE,
                `╭━━〔 🟢 <b>CONNECTION SUCCESSFUL</b> 〕━━╮\n\n💚 ধন্যবাদ! আপনার WhatsApp সফলভাবে কানেক্ট হয়েছে।\n📱 নম্বর: <code>+${esc(linkedNumber)}</code>\n🤖 Bot: <b>${esc(botName || OWNER_LABEL)}</b>\n🟢 Status: <b>ONLINE</b>\n\n👑 OWNER: <b>${OWNER_LABEL}</b>\n🛡️ ADMIN: <b>${ADMIN_LABEL}</b>\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
                linkKeyboard());
        };
        try {
            await send(chat.id,
                `🔗 <b>PAIRING PROCESS STARTED...</b>\n\n📱 নম্বর: <code>+${esc(number)}</code>\n🟡 Status: <b>Connecting...</b>\n\n👑 OWNER: <b>${OWNER_LABEL}</b>\n🛡️ ADMIN: <b>${ADMIN_LABEL}</b>\n\n⏳ অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।`,
                { reply_markup: linkKeyboard() });

            const result = await requestPairing(number, {
                kind: 'telegram',
                chatId: String(chat.id),
                telegramUserId: String(message.from?.id || ''),
                onLinked: async ({ number: linkedNumber, botName }) => {
                    await sendLinkedNotice(linkedNumber, botName);
                }
            });
            if (result.alreadyLinked) {
                await send(chat.id, `⚠️ <b>This number is already linked.</b>\n📱 <code>+${esc(number)}</code>`, { reply_markup: linkKeyboard() });
            } else if (result.code) {
                const code = String(result.code);
                const caption = `╭━━〔 🔑 <b>PAIRING CODE GENERATED</b> 〕━━╮\n\n📱 নম্বর: <code>+${esc(number)}</code>\n🔐 Pairing Code: <code>${esc(code)}</code>\n🟢 Status: <b>READY TO LINK</b>\n\n📋 কোডটি Copy করে WhatsApp → Linked Devices → Link with phone number-এ দিন।\n⏳ কোডের মেয়াদ শেষ হওয়ার আগে ব্যবহার করুন।\n\n👑 OWNER: <b>${OWNER_LABEL}</b>\n🛡️ ADMIN: <b>${ADMIN_LABEL}</b>\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;
                const sentCodeMessage = await sendPhoto(chat.id, CODE_IMAGE, caption, linkKeyboard(code));
                pairCodeMessageId = sentCodeMessage?.message_id || null;
                if (linkedBeforeCodeMessage && pairCodeMessageId) {
                    await telegram('deleteMessage', { chat_id: chat.id, message_id: pairCodeMessageId }).catch(() => {});
                }
            }
        } catch (error) {
            await send(chat.id, `❌ <b>Pairing failed.</b>\n\n<code>${esc(error.message || 'Unknown error')}</code>`).catch(() => {});
        } finally {
            inFlight.delete(number);
        }
        return;
    }

    if (/^\/start(?:@\w+)?$/i.test(text) || /^\/help(?:@\w+)?$/i.test(text)) {
        return sendPhoto(chat.id, CONNECT_IMAGE, usage(), linkKeyboard());
    }

    if (/^\/status(?:@\w+)?$/i.test(text)) {
        if (!owner(message.from)) return send(chat.id, '⛔ <b>Owner only.</b>');
        const sessions = getPairedSessions();
        return send(chat.id, `📊 <b>Pairing Status</b>\n\n🟢 Active sessions: <b>${sessions.length}</b>\n🔐 Session isolation: <b>ON</b>`);
    }

    const unpairMatch = text.match(/^\/unpair(?:@\w+)?(?:\s+([+\d][\d\s-]{7,20}))?$/i);
    if (unpairMatch) {
        if (!owner(message.from)) return send(chat.id, '⛔ <b>Owner only.</b>');
        const number = normalizeNumber(unpairMatch[1]);
        if (!validNumber(number)) return send(chat.id, 'Usage: <code>/unpair 8801XXXXXXXXX</code>');
        try {
            await unpairSession(number);
            return send(chat.id, `✅ <b>Session unpaired.</b>\n📱 <code>+${esc(number)}</code>\n\nOnly this session was removed.`);
        } catch (error) {
            return send(chat.id, `❌ <b>Unpair failed.</b>\n<code>${esc(error.message)}</code>`);
        }
    }
}

async function poll() {
    while (running) {
        try {
            const updates = await telegram('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] });
            for (const update of updates || []) {
                offset = Math.max(offset, Number(update.update_id) + 1);
                if (update.message) await handleMessage(update.message).catch(error => console.error('[TELEGRAM PAIR MESSAGE]', error.message));
            }
        } catch (error) {
            console.error('[TELEGRAM PAIR]', error.message);
            await sleep(2500);
        }
    }
}

export async function startTelegramPairBot() {
    if (running) return true;
    if (!TOKEN || TOKEN === TOKEN_PLACEHOLDER) {
        console.log('[TELEGRAM PAIR] Disabled: add your BotFather token in config.js (telegramBotToken) or TELEGRAM_BOT_TOKEN in .env');
        return false;
    }
    try {
        const me = await telegram('getMe');
        await telegram('deleteWebhook', { drop_pending_updates: false });
        await setCommands();
        running = true;
        console.log(`[TELEGRAM PAIR] @${me.username || me.first_name} started (public group pairing enabled)`);
        poll();
        return true;
    } catch (error) {
        console.error('[TELEGRAM PAIR] Startup failed:', error.message);
        return false;
    }
}

export function stopTelegramPairBot() { running = false; }
