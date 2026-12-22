export default {
    command: 'bot',
    aliases: [],
    category: 'general',
    description: 'Show the bot activation and quick-start information',
    usage: '.bot',
    isPrefixless: true,
    cooldown: 1000,
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const sessionNumber = String(sock?.sessionKey || sock?.user?.id || '').replace(/[^0-9]/g, '') || 'Unknown';
        const botName = context?.config?.botName || 'RAFSAN-X2.0';
        const now = new Date().toLocaleString('en-US', {
            timeZone: 'Asia/Dhaka',
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
        });
        const text = `╭──❍「 *BOT ACTIVATED* 」❍
├• 📅 ${now}
├• ✅ Status: ONLINE & READY
├• 💻 Version: ${context?.config?.version || '10.6.0'}
├• 👤 Owner: RAFSAN-X 2.0\n├• 🛡️ Admin: ${context?.config?.adminName || 'Admin'}
├• 📞 Contact: ${sessionNumber}
├• 🌐 Prefix: .
├• 💻 Mode: PUBLIC 🌐
├• 💡 ${((await import('../lib/commandHandler.js')).default.commands.size)} Commands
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

🔐 *Telegram Pair:* ${context?.config?.telegramPairLink || 'Not configured'}
📣 *WhatsApp Channel:* ${context?.config?.channelLink || 'Not configured'}

🤖 ${botName} • Private Session Ready`;
        await sock.sendMessage(chatId, { text }, { quoted: message });
    }
};
