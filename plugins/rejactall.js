export default {
    command: 'rejactall',
    aliases: ['rejectall', 'declineall', 'rejectallrequests'],
    category: 'group',
    description: 'Reject all pending group join requests',
    usage: '.rejactall',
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
            const result = await sock.groupRequestParticipantsUpdate(chatId, targets, 'reject');
            const rejected = Array.isArray(result) ? result.filter(x => x.status === '200' || x.status === 'success').length : targets.length;
            return sock.sendMessage(chatId, {
                text: `❌ *JOIN REQUESTS REJECTED*\n📥 মোট অনুরোধ: ${targets.length}\n❌ Reject request পাঠানো হয়েছে: ${rejected || targets.length}`
            }, { quoted: message });
        } catch (error) {
            return sock.sendMessage(chatId, { text: `❌ সব request reject করা যায়নি: ${error.message}` }, { quoted: message });
        }
    }
};
