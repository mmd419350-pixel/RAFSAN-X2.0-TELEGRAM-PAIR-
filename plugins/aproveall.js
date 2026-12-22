export default {
    command: 'aproveall',
    aliases: ['approveall', 'acceptall', 'approveallrequests'],
    category: 'group',
    description: 'Approve all pending group join requests',
    usage: '.aproveall',
    groupOnly: true,
    adminOnly: true,
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            const requests = await sock.groupRequestParticipantsList(chatId);
            const targets = (requests || []).map(item => item.jid).filter(Boolean);
            if (!targets.length) {
                return sock.sendMessage(chatId, { text: '📋 কোনো pending join request নেই।' }, { quoted: message });
            }
            const result = await sock.groupRequestParticipantsUpdate(chatId, targets, 'approve');
            const approved = Array.isArray(result) ? result.filter(x => x.status === '200' || x.status === 'success').length : targets.length;
            return sock.sendMessage(chatId, {
                text: `✅ *JOIN REQUESTS APPROVED*\n📥 মোট অনুরোধ: ${targets.length}\n✅ Approve request পাঠানো হয়েছে: ${approved || targets.length}`
            }, { quoted: message });
        } catch (error) {
            return sock.sendMessage(chatId, { text: `❌ সব request approve করা যায়নি: ${error.message}` }, { quoted: message });
        }
    }
};
