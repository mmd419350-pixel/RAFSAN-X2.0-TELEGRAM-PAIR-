import { getCurrentSessionKey } from './lightweight_store.js';
// Fast and LID/device-aware admin detection.
// Group metadata is cached briefly to avoid an API call for every incoming message.
const metadataCache = new Map();
const CACHE_TTL = 5000;

function token(value) {
    if (!value) return '';
    return String(value).trim().split(':')[0].split('@')[0];
}

function identitySet(...values) {
    const set = new Set();
    for (const value of values) {
        if (!value) continue;
        const raw = String(value).trim();
        if (!raw) continue;
        set.add(raw);
        set.add(token(raw));
    }
    return set;
}

function participantIsAdmin(participant) {
    return participant?.admin === 'admin' || participant?.admin === 'superadmin';
}

async function getMetadata(sock, chatId, force = false) {
    const now = Date.now();
    const cacheKey = `${getCurrentSessionKey()}::${chatId}`;
    const cached = metadataCache.get(cacheKey);
    if (!force && cached && now - cached.time < CACHE_TTL) return cached.metadata;
    const metadata = await sock.groupMetadata(chatId);
    metadataCache.set(cacheKey, { time: now, metadata });
    // Keep the cache small on long-running bots.
    if (metadataCache.size > 300) {
        const oldest = metadataCache.keys().next().value;
        if (oldest) metadataCache.delete(oldest);
    }
    return metadata;
}

export function invalidateAdminCache(chatId) {
    if (chatId) for (const key of metadataCache.keys()) { if (key.endsWith(`::${chatId}`)) metadataCache.delete(key); }
}

async function isAdmin(sock, chatId, senderId, options = {}) {
    try {
        const metadata = await getMetadata(sock, chatId, Boolean(options.force));
        const participants = metadata?.participants || [];

        const me = sock.user || {};
        const botIdentities = identitySet(
            me.id,
            me.lid,
            me.jid,
            me.user,
            me.phoneNumber,
            me.lid,
            sock.authState?.creds?.me?.id,
            sock.authState?.creds?.me?.lid
        );

        const senderIdentities = identitySet(senderId);

        const isBotAdmin = participants.some((p) => {
            if (!participantIsAdmin(p)) return false;
            const participantIdentities = identitySet(p.id, p.lid, p.phoneNumber, p.jid);
            for (const id of botIdentities) {
                if (participantIdentities.has(id)) return true;
            }
            return false;
        });

        const isSenderAdmin = participants.some((p) => {
            if (!participantIsAdmin(p)) return false;
            const participantIdentities = identitySet(p.id, p.lid, p.phoneNumber, p.jid);
            for (const id of senderIdentities) {
                if (participantIdentities.has(id)) return true;
            }
            return false;
        });

        return { isSenderAdmin, isBotAdmin, metadata };
    } catch (err) {
        console.error('❌ Error in isAdmin:', err);
        return { isSenderAdmin: false, isBotAdmin: false, metadata: null };
    }
}

export default isAdmin;
