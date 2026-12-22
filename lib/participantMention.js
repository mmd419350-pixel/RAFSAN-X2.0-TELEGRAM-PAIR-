/**
 * Resolve group-participant identities into a safe WhatsApp mention.
 *
 * Baileys 7.x can expose LID JIDs (xxxx@lid) in participant events.
 * Never use the LID number as visible text. Prefer the phone-number JID
 * supplied by the event/group metadata or the local LID mapping store.
 */

function asString(value) {
    return typeof value === 'string' ? value.trim() : '';
}

function base(value) {
    return asString(value).split(':')[0];
}

function digits(value) {
    return base(value).split('@')[0].replace(/\D/g, '');
}

function isPhoneJid(value) {
    return /@s\.whatsapp\.net$/i.test(asString(value));
}

function isLidJid(value) {
    return /@lid$/i.test(asString(value));
}

function toPhoneJid(value) {
    const v = asString(value);
    if (!v) return null;
    if (isPhoneJid(v)) return base(v).toLowerCase();
    const n = digits(v);
    if (n.length >= 8 && n.length <= 15 && !isLidJid(v)) return `${n}@s.whatsapp.net`;
    return null;
}

function sameIdentity(a, b) {
    const x = base(a);
    const y = base(b);
    if (!x || !y) return false;
    if (x === y) return true;
    return digits(x) && digits(x) === digits(y) && !isLidJid(x) && !isLidJid(y);
}

async function lidToPhone(sock, lid) {
    const value = asString(lid);
    if (!isLidJid(value)) return null;
    try {
        const mapped = await sock?.signalRepository?.lidMapping?.getPNForLID(value);
        const pn = toPhoneJid(mapped);
        if (pn) return pn;
    } catch {}
    return null;
}

function contactName(contact) {
    return asString(contact?.name) || asString(contact?.notify) || asString(contact?.pushName) || '';
}

/**
 * Returns a mention JID plus human-readable name.
 * The mention JID may be a PN JID or, as a last resort, a LID JID that
 * WhatsApp/Baileys can still address internally. The visible text is never
 * built from an unresolved LID number.
 */
export async function resolveParticipantMention(sock, groupMetadata, participant) {
    const p = typeof participant === 'string' ? { id: participant } : (participant || {});
    const rawIds = [p.id, p.jid, p.lid, p.phoneNumber, p.participantPn, p.participantAlt]
        .map(asString)
        .filter(Boolean);

    const groupParticipant = (groupMetadata?.participants || []).find((item) =>
        [item?.id, item?.jid, item?.lid, item?.phoneNumber].some((candidate) =>
            rawIds.some((id) => sameIdentity(candidate, id))
        )
    ) || p;

    let contact = null;
    const contacts = sock?.store?.contacts || {};
    for (const [key, value] of Object.entries(contacts)) {
        if ([key, value?.id, value?.jid, value?.lid, value?.phoneNumber].some((candidate) =>
            rawIds.some((id) => sameIdentity(candidate, id))
        )) {
            contact = value;
            break;
        }
    }

    const phoneCandidates = [
        groupParticipant?.phoneNumber,
        groupParticipant?.participantPn,
        groupParticipant?.phone,
        p.phoneNumber,
        p.participantPn,
        p.participantAlt,
        groupParticipant?.jid,
        groupParticipant?.id,
        contact?.phoneNumber,
        contact?.jid,
        contact?.id
    ];

    let mentionJid = null;
    for (const candidate of phoneCandidates) {
        const phoneJid = toPhoneJid(candidate);
        if (phoneJid) {
            mentionJid = phoneJid;
            break;
        }
    }

    if (!mentionJid) {
        const lidCandidates = [
            groupParticipant?.lid,
            groupParticipant?.id,
            groupParticipant?.jid,
            p.lid,
            p.id,
            p.jid
        ];
        for (const lid of lidCandidates) {
            const mapped = await lidToPhone(sock, lid);
            if (mapped) {
                mentionJid = mapped;
                break;
            }
        }
    }

    // If no PN mapping is available, keep the valid LID JID for the actual
    // mention target, but never expose the LID number in the visible text.
    if (!mentionJid) {
        mentionJid = [
            groupParticipant?.id,
            groupParticipant?.jid,
            groupParticipant?.lid,
            p.id,
            p.jid,
            p.lid
        ].map(asString).find(isLidJid) || null;
    }

    const displayName = contactName(groupParticipant) || contactName(contact) ||
        asString(p.notify) || asString(p.name) || asString(p.pushName) || 'Member';

    return { mentionJid, displayName };
}

export default resolveParticipantMention;
