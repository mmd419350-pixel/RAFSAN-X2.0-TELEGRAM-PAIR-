import { addWelcome, delWelcome, isWelcomeOn, addGoodbye, delGoodBye, isGoodByeOn } from '../lib/index.js';

async function handleWelcome(sock, chatId, message, match) {
    if (!match) {
        return sock.sendMessage(chatId, {
            text: `📥 *Welcome Message Setup*\n\n` +
                `✅ *.welcome on* — Enable welcome messages\n` +
                `🛠️ *.welcome set Your custom message* — Set a custom welcome message\n` +
                `🚫 *.welcome off* — Disable welcome messages\n\n` +
                `*Variables:*\n` +
                `• {user} — mentions the new member\n` +
                `• {group} — group name\n` +
                `• {count} — current member count\n` +
                `• {description} — group description`,
            quoted: message
        });
    }

    const [command, ...args] = match.split(' ');
    const lowerCommand = command.toLowerCase();
    const customMessage = args.join(' ');

    if (lowerCommand === 'on') {
        if (await isWelcomeOn(chatId)) {
            return sock.sendMessage(chatId, { text: '⚠️ Welcome messages are *already enabled*.', quoted: message });
        }
        const defaultMessage =
            `╭━━〔 🌸 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 / 𝐒𝐖𝐀𝐆𝐀𝐓𝐎𝐌 🌸 〕━━╮\n` +
            `┃ 👤 Member: {user}\n` +
            `┃ 👥 Members: {count}\n` +
            `┃ 🏠 Group: {group}\n` +
            `╰━━━━━━━━━━━━━━━━━━━━╯\n\n` +
            `🎉 Welcome to the family, {user}!\n` +
            `✨ নতুন journey শুরু হোক respect, friendship আর good vibes দিয়ে।\n` +
            `💬 Rules মেনে চলুন • Active থাকুন • Enjoy করুন 🤍\n` +
            `🤲 May your stay here be peaceful, memorable & blessed.`;
        await addWelcome(chatId, true, defaultMessage);
        return sock.sendMessage(chatId, {
            text: '✅ Welcome messages *enabled*.\n\nUse `.welcome set <message>` to customize.'
        }, { quoted: message });
    }

    if (lowerCommand === 'off') {
        if (!(await isWelcomeOn(chatId))) {
            return sock.sendMessage(chatId, { text: '⚠️ Welcome messages are *already disabled*.', quoted: message });
        }
        await delWelcome(chatId);
        return sock.sendMessage(chatId, { text: '✅ Welcome messages *disabled* for this group.', quoted: message });
    }

    if (lowerCommand === 'set') {
        if (!customMessage) {
            return sock.sendMessage(chatId, {
                text: '⚠️ Example: `.welcome set Welcome {user} to {group}! Members: {count}`',
                quoted: message
            });
        }
        await addWelcome(chatId, true, customMessage);
        return sock.sendMessage(chatId, { text: '✅ Custom welcome message *saved*.\n`{count}` shows the current member count.', quoted: message });
    }

    return sock.sendMessage(chatId, {
        text: `❌ Invalid command.\n\nUse:\n*.welcome on*\n*.welcome set [message]*\n*.welcome off*`,
        quoted: message
    });
}

async function handleGoodbye(sock, chatId, message, match) {
    if (!match) {
        return sock.sendMessage(chatId, {
            text: `📤 *Goodbye Message Setup*\n\n` +
                `✅ *.goodbye on* — Enable goodbye messages\n` +
                `🛠️ *.goodbye set Your custom message* — Set a custom goodbye message\n` +
                `🚫 *.goodbye off* — Disable goodbye messages\n\n` +
                `*Variables:*\n` +
                `• {user} — mentions the leaving member\n` +
                `• {group} — group name\n` +
                `• {count} — current member count`,
            quoted: message
        });
    }

    const lower = match.toLowerCase();

    if (lower === 'on') {
        if (await isGoodByeOn(chatId)) {
            return sock.sendMessage(chatId, { text: '⚠️ Goodbye messages are *already enabled*.', quoted: message });
        }
        const defaultMessage =
            `╭━━〔 🥀 𝐆𝐎𝐎𝐃𝐁𝐘𝐄 / 𝐁𝐈𝐃𝐀𝐘 🥀 〕━━╮\n` +
            `┃ 👤 Member: {user}\n` +
            `┃ 👥 Members now: {count}\n` +
            `┃ 🏠 Group: {group}\n` +
            `╰━━━━━━━━━━━━━━━━━━━━╯\n\n` +
            `💔 We'll miss you, {user}.\n` +
            `🌙 তোমার হাসি, adda আর memories miss করবো।\n` +
            `🤲 Take care, stay safe & stay blessed.\n` +
            `🚪 ফিরে আসতে চাইলে door সবসময় open থাকবে.`;
        await addGoodbye(chatId, true, defaultMessage);
        return sock.sendMessage(chatId, {
            text: '✅ Goodbye messages *enabled*.\n\nUse `.goodbye set <message>` to customize.'
        }, { quoted: message });
    }

    if (lower === 'off') {
        if (!(await isGoodByeOn(chatId))) {
            return sock.sendMessage(chatId, { text: '⚠️ Goodbye messages are *already disabled*.', quoted: message });
        }
        await delGoodBye(chatId);
        return sock.sendMessage(chatId, { text: '✅ Goodbye messages *disabled* for this group.', quoted: message });
    }

    if (lower.startsWith('set ')) {
        const customMessage = match.substring(4).trim();
        if (!customMessage) {
            return sock.sendMessage(chatId, {
                text: '⚠️ Example: `.goodbye set Goodbye {user}! Members now: {count}`',
                quoted: message
            });
        }
        await addGoodbye(chatId, true, customMessage);
        return sock.sendMessage(chatId, { text: '✅ Custom goodbye message *saved*.\n`{count}` shows the current member count.', quoted: message });
    }

    return sock.sendMessage(chatId, {
        text: `❌ Invalid command.\n\nUse:\n*.goodbye on*\n*.goodbye set [message]*\n*.goodbye off*`,
        quoted: message
    });
}

export { handleWelcome, handleGoodbye };
