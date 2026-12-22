import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore,
    Browsers,
    jidDecode,
    delay
} from '@whiskeysockets/baileys';
import NodeCache from 'node-cache';
import pino from 'pino';
import fs from 'fs';
import path from 'path';
import store, { runWithSessionContext } from './lightweight_store.js';
import { handleMessages, handleGroupParticipantUpdate, handleStatus, handleCall } from './messageHandler.js';

const CLONES_DIR = path.join(process.cwd(), 'session', 'clones');
const activeClones = new Map();
let cachedVersion = null;
let cachedVersionAt = 0;
let restoreStarted = false;
const pendingPairs = new Set();

function normalizeNumber(input) {
    return String(input || '').replace(/\D/g, '');
}

function validateNumber(number) {
    return /^\d{10,15}$/.test(number);
}

function sessionPathFor(number) {
    return path.join(CLONES_DIR, number);
}

function metaPathFor(number) {
    return path.join(sessionPathFor(number), 'session.json');
}

function ensureDir(dir) {
    fs.mkdirSync(dir, { recursive: true });
}

function readMeta(number) {
    try {
        const file = metaPathFor(number);
        if (!fs.existsSync(file)) return null;
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
        return null;
    }
}

function writeMeta(number, patch = {}) {
    const dir = sessionPathFor(number);
    ensureDir(dir);
    const current = readMeta(number) || {};
    fs.writeFileSync(metaPathFor(number), JSON.stringify({
        userNumber: number,
        createdAt: current.createdAt || Date.now(),
        ...current,
        ...patch
    }, null, 2));
}

function removeSession(number) {
    activeClones.delete(number);
    try {
        fs.rmSync(sessionPathFor(number), { recursive: true, force: true });
    } catch {}
}

function formatCode(code) {
    return String(code || '').replace(/\s/g, '').match(/.{1,4}/g)?.join('-') || String(code || '');
}

async function getVersion(forceRefresh = false) {
    // Pairing is sensitive to protocol revisions. Use the version advertised by
    // the installed Baileys release instead of mixing it with the live WA-Web
    // revision, which can be newer than this Baileys build understands.
    if (!cachedVersion || forceRefresh || (Date.now() - cachedVersionAt) > 10 * 60 * 1000) {
        try {
            const latest = await fetchLatestBaileysVersion();
            if (Array.isArray(latest?.version) && latest.version.length >= 3) {
                cachedVersion = latest.version;
                cachedVersionAt = Date.now();
            }
        } catch (e) {
            if (!cachedVersion) throw new Error(`Unable to determine WhatsApp Web version: ${e.message}`);
        }
    }
    return cachedVersion;
}

function buildSocket(state) {
    return makeWASocket({
        version: state.version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        // Use a canonical Linux/Chrome identity for server-side pairing.
        // Non-canonical/custom browser labels can produce dead pairing codes.
        browser: Browsers.macOS('Chrome'),
        countryCode: state.countryCode || undefined,
        auth: {
            creds: (state.authState.state || state.authState).creds,
            keys: makeCacheableSignalKeyStore((state.authState.state || state.authState).keys, pino({ level: 'fatal' }))
        },
        markOnlineOnConnect: false,
        syncFullHistory: false,
        msgRetryCounterCache: new NodeCache({ stdTTL: 600, checkperiod: 120, maxKeys: 1000 }),
        connectTimeoutMs: 60000,
        defaultQueryTimeoutMs: 60000,
        keepAliveIntervalMs: 20000,
        generateHighQualityLinkPreview: false
    });
}

async function startClone(number, options = {}) {
    const userNumber = normalizeNumber(number);
    if (!validateNumber(userNumber)) throw new Error('Invalid phone number. Use country code without + or spaces.');

    const existing = activeClones.get(userNumber);
    if (existing?.socket) {
        return { ...existing, alreadyActive: true };
    }

    ensureDir(CLONES_DIR);
    const sessionPath = sessionPathFor(userNumber);
    ensureDir(sessionPath);

    const authState = await useMultiFileAuthState(sessionPath);
    const version = await getVersion(!authState.state.creds.registered);
    const countryCode = userNumber.startsWith('880') ? 'BD' : undefined;
    const socket = buildSocket({ authState, version, countryCode });
    socket.store = store;
    // Every paired account gets an immutable session key used by settings and group controls.
    socket.sessionKey = userNumber;
    socket.public = true;
    socket.decodeJid = (jid) => {
        if (!jid) return jid;
        if (/:[0-9]+@/i.test(jid)) {
            const decoded = jidDecode(jid);
            if (decoded?.user && decoded?.server) return `${decoded.user}@${decoded.server}`;
        }
        return jid;
    };

    const state = {
        number: userNumber,
        socket,
        authState,
        reconnectTimer: null,
        reconnectAttempts: 0,
        pairingRequested: false,
        pairingCode: null,
        closed: false,
        requester: options.requester || null
    };
    activeClones.set(userNumber, state);
    writeMeta(userNumber, {
        status: authState.state.creds.registered ? 'restoring' : 'waiting_pair',
        lastStartedAt: Date.now(),
        connectionChatId: options.requester?.chatId || readMeta(userNumber)?.connectionChatId || null
    });

    authState.saveCreds && socket.ev.on('creds.update', async () => {
        try {
            await authState.saveCreds();
            writeMeta(userNumber, {
                status: authState.state.creds.registered ? 'linked' : 'waiting_pair',
                lastCredsUpdate: Date.now()
            });
        } catch (e) {
            console.error(`[PAIR ${userNumber}] saveCreds:`, e.message);
        }
    });

    socket.ev.on('messages.upsert', async (update) => {
        try { await runWithSessionContext(userNumber, () => handleMessages(socket, update)); }
        catch (e) { console.error(`[PAIR ${userNumber}] message handler:`, e.message); }
    });
    socket.ev.on('group-participants.update', async (update) => {
        try { await runWithSessionContext(userNumber, () => handleGroupParticipantUpdate(socket, update)); } catch (e) { console.error(`[PAIR ${userNumber}] group handler:`, e.message); }
    });
    socket.ev.on('status.update', async (update) => {
        try { await runWithSessionContext(userNumber, () => handleStatus(socket, update)); } catch (e) { console.error(`[PAIR ${userNumber}] status handler:`, e.message); }
    });
    socket.ev.on('call', async (calls) => {
        try { await runWithSessionContext(userNumber, () => handleCall(socket, calls)); } catch (e) { console.error(`[PAIR ${userNumber}] call handler:`, e.message); }
    });

    socket.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
        if (connection === 'open') {
            state.reconnectAttempts = 0;
            state.pairingRequested = false;
            state.pairingCode = null;
            writeMeta(userNumber, {
                status: 'online',
                connectedAt: Date.now(),
                linkedNumber: socket.user?.id || `${userNumber}@s.whatsapp.net`
            });
            if (!global.conns) global.conns = [];
            if (!global.conns.includes(socket)) global.conns.push(socket);

            const meta = readMeta(userNumber) || {};

            // Send a private activation notice to the WhatsApp number that was just linked.
            // This is intentionally session-local: every paired account receives only its own notice.
            try {
                const bs = (await import('./sessionSettings.js')).getBotSettings(socket);
                const ownerName = 'RAFSAN-X2.0';
                const now = new Date().toLocaleString('en-US', {
                    timeZone: 'Asia/Dhaka',
                    year: 'numeric', month: '2-digit', day: '2-digit',
                    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
                });
                const prefix = '.';
                const activationText = `╭──❍「 *BOT ACTIVATED* 」❍
├• 📅 ${now}
├• ✅ Status: ONLINE & READY
├• 💻 Version: 10.6.0
├• 👤 Owner: RAFSAN-X 2.0
├• 🛡️ Admin: ᥫ᭡𝐀𝐝𝐢𝐥 ᵐᵉᵃʷʷʷ𐙚𓍯
├• 📞 Contact: ${userNumber}
├• 🌐 Prefix: ${prefix}
├• 💻 Mode: PUBLIC 🌐
├• 💡 ${((await import('./commandHandler.js')).default.commands.size)} Commands
╰─┬─★─☆─♪♪─❍
╭─┴❍「 *QUICK START* 」❍
◈ • .menu - All commands
◈ • .help - Bot guide
◈ • .owner - Contact owner
◈ • .settings - Settings
◈ • .ping - Check speed
◈ • .update - Update bot
╰─┬─★─☆─♪♪─❍
╭─┴❍「 *CONNECT* 」❍
◈ • 🔐 Telegram Pair Group
◈ • 📞 Owner: +8801787638926
╰───★─☆─♪♪─❍

🔐 *Telegram Pair:* https://t.me/+PGq0pf-gsVtkZGZl
📣 *WhatsApp Channel:* https://whatsapp.com/channel/0029VbEAzeGBKfi1KRoYGM36

🤖 ${bs.botName || ownerName} • Private Session Ready`;
                await socket.sendMessage(`${userNumber}@s.whatsapp.net`, { text: activationText });
            } catch (activationError) {
                console.error(`[PAIR ${userNumber}] activation notice failed:`, activationError.message);
            }

            const connectionChatId = state.requester?.chatId || meta.connectionChatId || null;
            if (state.requester?.kind === 'telegram') {
                try {
                    await state.requester.onLinked?.({
                        number: userNumber,
                        botName: (await import('./sessionSettings.js')).getBotSettings(socket)?.botName || 'RAFSAN-X2.0'
                    });
                } catch (telegramNotifyError) {
                    console.error(`[PAIR ${userNumber}] Telegram linked notification failed:`, telegramNotifyError.message);
                }
            } else if (connectionChatId) {
                try {
                    const scoped = await import('./sessionSettings.js');
                    const bs = scoped.getBotSettings(socket);
                    await socket.sendMessage(connectionChatId, {
                        text: `╭━━━━━━━━━━━━━━━━━━━━━━╮
┃   ⚡ ${bs.botName || 'RAFSAN-X2.0'} • ONLINE ⚡
╰━━━━━━━━━━━━━━━━━━━━━━╯

╭─〔 🔗 CONNECTION 〕─╮
┃ ✅ WhatsApp linked
┃ ✅ Session verified
┃ ✅ Commands loaded
┃ ✅ System ready
╰────────────────────╯

🟢 Status : *ACTIVE*
⚡ Engine : *FAST & STABLE*
🧠 Mode   : *SMART*
🕒 Time   : ${new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}

╭─〔 🤖 BOT READY 〕─╮
┃ Welcome to *${bs.botName || 'RAFSAN-X2.0'}*
┃ Your assistant is now online.
╰────────────────────╯

👑 *POWERED BY ${bs.botName || 'RAFSAN-X2.0'}*`
                    }).catch(() => {});
                } catch {}
                if (state.requester?.sock && state.requester?.chatId && state.requester.sock !== socket) {
                    try {
                        await state.requester.sock.sendMessage(state.requester.chatId, {
                            text: `✅ *PAIR SUCCESS*
📱 Number: *${userNumber}*
🟢 Status: *ONLINE*
💾 Session: *SAVED*`
                        }, { quoted: state.requester.message });
                    } catch {}
                }
            }
            state.requester = null;
            return;
        }

        if (connection !== 'close') return;
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        state.lastDisconnectCode = statusCode;
        const wasLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 401;

        const idx = global.conns?.indexOf(socket);
        if (idx >= 0) global.conns.splice(idx, 1);

        // Never auto-reconnect an unregistered pairing socket. A fresh pairing
        // request must create a fresh socket; reconnecting here can leave a
        // ghost "already being paired" session behind.
        const isUnregisteredPairing = !authState.state.creds.registered && (state.pairingRequested || options.requestPairing);
        if (isUnregisteredPairing && !wasLoggedOut) {
            state.closed = true;
            writeMeta(userNumber, { status: 'pairing_socket_closed', lastDisconnect: Date.now(), pairingError: statusCode || null });
            activeClones.delete(userNumber);
            try { clearTimeout(state.reconnectTimer); } catch {}
            try { fs.rmSync(sessionPath, { recursive: true, force: true }); } catch {}
            return;
        }

        if (wasLoggedOut || state.closed) {
            writeMeta(userNumber, { status: 'logged_out', loggedOutAt: Date.now() });
            removeSession(userNumber);
            return;
        }

        if (activeClones.get(userNumber)?.socket !== socket) return;
        state.reconnectAttempts += 1;
        const wait = Math.min(30000, 2000 * Math.pow(2, Math.min(state.reconnectAttempts - 1, 4)));
        writeMeta(userNumber, { status: 'reconnecting', reconnectInMs: wait, lastDisconnect: Date.now() });
        clearTimeout(state.reconnectTimer);
        state.reconnectTimer = setTimeout(async () => {
            try {
                activeClones.delete(userNumber);
                await startClone(userNumber, { reconnect: true, connectionChatId: readMeta(userNumber)?.connectionChatId || null });
            } catch (e) {
                console.error(`[PAIR ${userNumber}] reconnect failed:`, e.message);
            }
        }, wait);
    });

    // Pairing code is generated locally by this session — no external pairing server/API.
    // WhatsApp can close the socket before a QR event on some current server-side
    // handshakes, so request the code as soon as the socket reaches `connecting`
    // (or emits QR), rather than waiting for QR exclusively.
    if (!authState.state.creds.registered && options.requestPairing !== false) {
        let ready = false;
        let resolveReady;
        let rejectReady;
        const readyPromise = new Promise((resolve, reject) => {
            resolveReady = resolve;
            rejectReady = reject;
        });
        const onReady = ({ connection, qr, lastDisconnect }) => {
            if (ready) return;
            if (connection === 'connecting' || qr) {
                ready = true;
                resolveReady();
            } else if (connection === 'close') {
                const code = lastDisconnect?.error?.output?.statusCode;
                rejectReady(new Error(`WhatsApp closed the pairing socket before code generation (status ${code || 'unknown'}).`));
            }
        };
        socket.ev.on('connection.update', onReady);
        try {
            await Promise.race([
                readyPromise,
                delay(25000).then(() => { throw new Error('WhatsApp did not reach the pairing stage within 25 seconds.'); })
            ]);
        } catch (e) {
            state.closed = true;
            activeClones.delete(userNumber);
            try { clearTimeout(state.reconnectTimer); } catch {}
            try { socket.end?.(e); } catch {}
            try {
                if (!authState.state.creds.registered) fs.rmSync(sessionPath, { recursive: true, force: true });
            } catch {}
            writeMeta(userNumber, { status: 'pairing_failed', error: e.message, failedAt: Date.now() });
            throw e;
        } finally {
            socket.ev.off?.('connection.update', onReady);
        }

        try {
            // Allow the Noise/WebSocket handshake to settle before sending the
            // companion pairing request. This reduces transient 428/405 failures.
            await delay(700);
            if (state.closed) throw new Error('Pairing socket closed before code generation.');
            const code = await socket.requestPairingCode(userNumber);
            if (!code) throw new Error('WhatsApp returned an empty pairing code.');
            state.pairingCode = formatCode(code);
            state.pairingRequested = true;
            state.pairingExpiresAt = Date.now() + 120000;
            writeMeta(userNumber, {
                status: 'pairing_code_sent',
                pairingAt: Date.now(),
                pairingExpiresAt: state.pairingExpiresAt,
                waWebVersion: version
            });
        } catch (e) {
            writeMeta(userNumber, { status: 'pairing_failed', error: e.message, failedAt: Date.now() });
            state.closed = true;
            activeClones.delete(userNumber);
            try { clearTimeout(state.reconnectTimer); } catch {}
            try { socket.end(e); } catch {}
            // A failed fresh pairing must not leave a ghost auth directory that
            // makes the next request report "already being paired".
            try {
                if (!authState.state.creds.registered) {
                    fs.rmSync(sessionPath, { recursive: true, force: true });
                }
            } catch {}
            throw e;
        }
    }

    return state;
}

export async function requestPairing(number, requester) {
    const userNumber = normalizeNumber(number);
    if (!validateNumber(userNumber)) throw new Error('Invalid phone number. Use country code without + or spaces.');

    if (pendingPairs.has(userNumber)) {
        const existingPending = activeClones.get(userNumber);
        if (existingPending?.pairingCode) return { code: existingPending.pairingCode, alreadyActive: true };
        throw new Error('This number is already being paired. Wait for the current request to finish.');
    }

    const existing = activeClones.get(userNumber);
    if (existing?.socket) {
        if (existing.pairingCode && existing.pairingExpiresAt > Date.now()) {
            return { code: existing.pairingCode, alreadyActive: true };
        }
        if (existing.socket.authState?.creds?.registered || existing.authState?.state?.creds?.registered) {
            return { alreadyLinked: true };
        }
        // A stale unregistered socket should not block a fresh request.
        try { clearTimeout(existing.reconnectTimer); } catch {}
        activeClones.delete(userNumber);
        try { existing.socket.end?.(new Error('Replacing stale pairing socket.')); } catch {}
    }

    pendingPairs.add(userNumber);
    try {
        const state = await startClone(userNumber, {
            requester,
            requestPairing: true
        });
        return { code: state.pairingCode, alreadyActive: false };
    } finally {
        pendingPairs.delete(userNumber);
    }
}

export async function unpairSession(number) {
    const userNumber = normalizeNumber(number);
    if (!validateNumber(userNumber)) throw new Error('Invalid phone number. Use country code without + or spaces.');
    const state = activeClones.get(userNumber);
    if (state?.reconnectTimer) clearTimeout(state.reconnectTimer);
    if (state?.socket) {
        try { await state.socket.logout(); } catch {}
        try { state.socket.end?.(new Error('Session unpaired by Telegram owner.')); } catch {}
    }
    removeSession(userNumber);
    return true;
}

export async function startAllCloneSessions() {
    if (restoreStarted) return;
    restoreStarted = true;
    ensureDir(CLONES_DIR);
    const entries = fs.readdirSync(CLONES_DIR, { withFileTypes: true }).filter(e => e.isDirectory());
    const numbers = entries.map(e => e.name).filter(validateNumber);
    if (!numbers.length) return;

    console.log(`🔄 Restoring ${numbers.length} paired WhatsApp session(s)...`);
    // Restore a small batch at a time so many sessions can come online without
    // creating a startup CPU/RAM spike on small panels.
    const batchSize = 2;
    for (let i = 0; i < numbers.length; i += batchSize) {
        const batch = numbers.slice(i, i + batchSize);
        await Promise.all(batch.map(async (number) => {
            try {
                const creds = path.join(sessionPathFor(number), 'creds.json');
                if (!fs.existsSync(creds)) return;
                await startClone(number, { requestPairing: false, restore: true });
            } catch (e) {
                console.error(`[PAIR ${number}] restore failed:`, e.message);
            }
        }));
        if (i + batchSize < numbers.length) await delay(300);
    }
}

export function getPairedSessions() {
    return [...activeClones.keys()];
}
