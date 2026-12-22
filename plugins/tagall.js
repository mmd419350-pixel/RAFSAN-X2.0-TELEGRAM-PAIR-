export default {
    command: 'tagall', aliases: ['everyone', 'all'], category: 'admin', description: 'Tag all group members with their usernames', usage: '.tagall', groupOnly: true, adminOnly: true,
    async handler(sock, message, args, context) {
        const { chatId, channelInfo } = context;
        try {
            const metadata = await sock.groupMetadata(chatId);
            const participants = metadata.participants || [];
            if (!participants.length) return sock.sendMessage(chatId, { text: '❌ No participants found.', ...channelInfo }, { quoted: message });
            let messageText = '╭━━━〔 📢 TAG ALL 〕━━━╮\n┃ সবাই একটু active হও 😎\n╰━━━━━━━━━━━━━━━━━━╯\n\n';
            for (const p of participants) messageText += `@${p.id.split('@')[0]}\n`;
            return sock.sendMessage(chatId, { text: messageText, mentions: participants.map(p => p.id), ...channelInfo }, { quoted: message });
        } catch (error) {
            console.error('Error in tagall command:', error);
            return sock.sendMessage(chatId, { text: '❌ *Tagall failed.* Bot admin আছে কিনা check করুন.', ...channelInfo }, { quoted: message });
        }
    }
};
