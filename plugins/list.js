import config from '../config.js';
/*****************************************************************************
 *                                                                           *
 *                     Developed By Rafsan-X                               *
 *                                                                           *
 *  🌐  GitHub   : https://github.com/𝙓𝙖𝙛𝙨𝙖𝙣 𝙓 𝙩𝙖𝙘𝙝                         *
 *  ▶️  YouTube  : https://youtube.com/@Rafsan-X                       *
 *  💬  WhatsApp : https://whatsapp.com/channel/0029VbEAzeGBKfi1KRoYGM36     *
 *                                                                           *
 *    © 2026 𝙓𝙖𝙛𝙨𝙖𝙣 𝙓 𝙩𝙖𝙘𝙝. All rights reserved.                            *
 *                                                                           *
 *    Description: This file is part of the Rafsan-X Project.                 *
 *                 Unauthorized copying or distribution is prohibited.       *
 *                                                                           *
 *****************************************************************************/
import commandHandler from '../lib/commandHandler.js';
import path from 'path';
import fs from 'fs';
import { getBotSettings, sessionMenuStatePath } from '../lib/sessionSettings.js';

// Menu-only pair information.
const TELEGRAM_PAIR_LINK = config.telegramPairLink || '';
const PAIR_OWNER_NUMBER = '+8801787638926';
const PAIR_OWNER_NAME = 'RAFSAN-X 2.0';
const MENU_NEWSLETTER = {
    newsletterJid: '120363411192217989@newsletter',
    newsletterName: 'RAFSAN-X 2.0',
    serverMessageId: -1
};
const MENU_CONTEXT_INFO = {
    forwardingScore: 1,
    isForwarded: true,
    forwardedNewsletterMessageInfo: MENU_NEWSLETTER
};
const DISPLAY_SHORTCUTS = {
    antilink: 'anlk', antispam: 'atsm', antistatus: 'ats', antibot: 'atb',
    antiflood: 'atfl', antimedia: 'atm', antigroupmention: 'agm',
    groupstatus: 'gsts', antipromote: 'apm', antidemote: 'adm',
    kickadmins: 'kads', promoteall: 'pall', demoteall: 'dall',
    antiaudio: 'ata', adildelete: 'adildel'
};
function commandLine(command, prefix, marker = '✦') {
    const key = String(command).toLowerCase();
    const registered = commandHandler.commands.get(key);
    const aliases = [...new Set([
        ...(DISPLAY_SHORTCUTS[key] ? [DISPLAY_SHORTCUTS[key]] : []),
        ...(registered?.aliases || [])
    ])].filter(alias => alias && String(alias).toLowerCase() !== key);
    // Render every shortcut as its own WhatsApp monospace chip.
    // Individual backtick pairs produce separate grey boxed aliases in chat.
    const aliasLine = aliases.length
        ? `│   ↳ ${aliases.map(alias => `\`${prefix}${alias}\``).join('  ')}\n`
        : '';
    return `│ ${marker} ${prefix}${command}\n${aliasLine}`;
}
function formatTime() {
    const now = new Date();
    const options = {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: config.timeZone || 'UTC'
    };
    return now.toLocaleTimeString('en-US', options);
}
const premiumMenuStyle = {
    render({ info, categories, prefix }) {
        let t = `╭━━━〔 ⚡ ${info.bot.toUpperCase()} ⚡ 〕━━━╮\n`;
        t += `┃ 👑 Owner   : RAFSAN-X 2.0\n`;
        t += `┃ 🛡️ Admin   : ${config.adminName || 'Admin'}\n`;
        t += `┃ 🔧 Prefix  : ${info.prefix}\n`;
        t += `┃ 📦 Commands: ${info.total}\n`;
        t += `┃ 💎 Version : ${info.version}\n`;
        t += `┃ 🕒 Time    : ${info.time}\n`;
        t += `┃ ✈️ Telegram Pair : ${TELEGRAM_PAIR_LINK}\n`;
        t += `┃ 👑 Pair Owner : ${PAIR_OWNER_NAME} | ${PAIR_OWNER_NUMBER}\n`;
        t += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n\n`;
        for (const [cat, cmds] of categories) {
            t += `╭─❖ *${cat.toUpperCase()}* ❖\n`;
            for (const c of cmds) t += commandLine(c, prefix, '✦');
            t += `╰────────────────────────\n`;
        }
        t += `\n╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮\n`;
        t += `┃ 🚀 *FAST • STABLE • SECURE*\n`;
        t += `┃ 🛡️ Group Protection Active\n`;
        t += `┃ ❤️ Owner: RAFSAN-X 2.0\n`;
        t += `┃ 🛡️ Admin: ${config.adminName || 'Admin'}\n`;
        t += `┃ 📣 Channel: ${config.channelLink || ''}\n`;
        t += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;
        return t;
    }
};

const menuStyles = [
    {
        render({ _title, info, categories, prefix }) {
            let t = `╭────────────────────────────╮
 │              🚀 Rafsan-X 🚀
 │             Concact: +8801787638926
  ╰────────────────────────────╯\n`;
            t += `┃ ✨ *Bot: ${info.bot}*\n`;
            t += `┃ 🔧 *Prefix: ${info.prefix}*\n`;
            t += `┃ 📦 *Plugin: ${info.total}*\n`;
            t += `┃ 💎 *Version: ${info.version}*\n`;
            t += `┃ ⏰ *Time: ${info.time}*\n`;
            t += `┃ ✈️ *Telegram Pair:* ${TELEGRAM_PAIR_LINK}\n`;
            t += `┃ 👑 *Pair Owner:* ${PAIR_OWNER_NAME} | ${PAIR_OWNER_NUMBER}\n`;
            for (const [cat, cmds] of categories) {
                t += `┃━━━ *${cat.toUpperCase()}* ━✦\n`;
                for (const c of cmds)
                    t += commandLine(c, prefix, '➤');
            }
            t += `╔═══════『 STATUS 』═══════╗
 ║            🟢 SYSTEM ONLINE
 ║            ⚡ SPEED : 100%
 ║            🛡️ SECURITY : MAXIMUM
 ║            💎 VERSION : PREMIUM
 ╚══════════════════════════╝`;
            return t;
        }
    },
    {
        render({ _title, info, categories, prefix }) {
            let t = `╔══════════════════════════   ════╗
 ║                👑 Rafsan-X 👑
 ║           ⚜️ Concact: +8801787638926⚜️
   ╚═══════════════════════════  ═══╝\n`;
            t += `◈├• 🌟 *Bot: ${info.bot}*\n`;
            t += `◈├• ⚙️ *Prefix: ${info.prefix}*\n`;
            t += `◈├• 🍫 *Plugins: ${info.total}*\n`;
            t += `◈├• 💎 *Version: ${info.version}*\n`;
            t += `◈├• ⏰ *Time: ${info.time}*\n`;
            for (const [cat, cmds] of categories) {
                t += `◈├─❍「 *${cat.toUpperCase()}* 」❍\n`;
                for (const c of cmds)
                    t += commandLine(c, prefix, '•');
            }
            t += `╭━━━〔 💎 SYSTEM ACTIVE 💎 〕━━━╮
 ┃            ⚡ Fast Response
 ┃             🛡️ Secure System
 ┃            🚀 Premium Features
  ╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;
            return t;
        }
    },
    {
        render({ _title, info, categories, prefix }) {
            let t = `┏━━━━━━━━━━━━━━━━━━━━━━━━━━  ━━┓
 ┃               💀 Rafsan-X 💀
 ┃          『 Concact: +8801787638926』
 ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━ ━┛\n`;
            t += `┃• *Bot : ${info.bot}*\n`;
            t += `┃• *Prefixes : ${info.prefix}*\n`;
            t += `┃• *Plugins : ${info.total}*\n`;
            t += `┃• *Version : ${info.version}*\n`;
            t += `┃• *Time : ${info.time}*\n`;
            for (const [cat, cmds] of categories) {
                t += `┃━━━━ *${cat.toUpperCase()}* ━━◆\n`;
                for (const c of cmds)
                    t += commandLine(c, prefix, '▸');
            }
            t += `◤━━━━━━━━━━━━━━━━━━━━━━◥
              ⚡ ACCESS GRANTED
               ⚡ SYSTEM ONLINE
             ⚡ ALL MODULES READY
  ◣━━━━━━━━━━━━━━━━━━━━━━◢`;
            return t;
        }
    },
    {
        render({ _title, info, categories, prefix }) {
            let t = `╭━━━━━━━━━━━━━━━━━━━━━━━╮
  ┃             💎 Rafsan-X
  ┃          ✨ LUXURY BOT PANEL ✨
  ╰━━━━━━━━━━━━━━━━━━━━━━━╯\n`;
            t += `║➩ *Bot: ${info.bot}*\n`;
            t += `║➩ *Prefixes: ${info.prefix}*\n`;
            t += `║➩ *Plugins: ${info.total}*\n`;
            t += `║➩ *Version: ${info.version}*\n`;
            t += `║➩ *Time: ${info.time}*\n`;
            for (const [cat, cmds] of categories) {
                t += `║══ *${cat.toUpperCase()}* ══✧\n`;
                for (const c of cmds)
                    t += commandLine(c, prefix, '✦');
            }
            t += `┏━━━━━━━━━━━━━━━━━━━━━┓
  ┃           🔹 Premium Edition
  ┃          Concact: +8801787638926
  ┃           🔹 Ultra Performance
  ┗━━━━━━━━━━━━━━━━━━━━━┛`;
            return t;
        }
    },
    {
        render({ _title, info, categories, prefix }) {
            let t = `┏━━━━━━━━━━━━━━━━━━━━━━━━━━  ━━┓
 ┃               💀 Rafsan-X 💀
 ┃          『 Concact: +8801787638926』
 ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━ ━┛\n`;
            t += `┃☞ *Bot: ${info.bot}*\n`;
            t += `┃☞ *Prefixes: ${info.prefix}*\n`;
            t += `┃☞ *Plugins: ${info.total}*\n`;
            t += `┃☞ *Version: ${info.version}*\n`;
            t += `┃☞ *Time: ${info.time}*\n`;
            for (const [cat, cmds] of categories) {
                t += `┃━━━〔 *${cat.toUpperCase()}* 〕━❀\n`;
                for (const c of cmds)
                    t += commandLine(c, prefix, '☞');
            }
            t += `╔══════════════════════════════════════╗
║          ✦ MY INTRODUCTION ✦         ║
╠══════════════════════════════════════╣
║ 👤 Name       : Rafsan Talukder      ║
║ 🎂 Age        : 19                   ║
║ 🎓 Class      : 2nd Year             ║
║ 📍 From       : Sylhet, Bangladesh   ║
║ 💼 Profession : Bot Creator & Editor ║
║ 🤖 Skills     : Bot Development      ║
║ 🎨 Hobby      : AI Photo Editing     ║
║ 💻 Learning   : Programming & AI     ║
║ 🌟 Goal       : Become a Professional║
║                 Bot Developer        ║
║ ❤️ Status     : Always Learning      ║
╠══════════════════════════════════════╣
║     Thanks For Visiting My Profile!  ║
║            Have a Nice Day! 💖        ║
╚══════════════════════════════════════╝`;
            return t;
        }
    },
    {
        render({ _title, info, categories, prefix }) {
            let t = `╔══════════════════════════   ════╗
 ║                👑 Rafsan-X 👑
 ║              Concact: +8801787638926
   ╚═══════════════════════════  ═══╝\n`;
            t += `┃ ¤ *Bot: ${info.bot}*\n`;
            t += `┃ ¤ *Prefixes: ${info.prefix}*\n`;
            t += `┃ ¤ *Plugins: ${info.total}*\n`;
            t += `┃ ¤ *Version: ${info.version}*\n`;
            t += `┃ ¤ *Time: ${info.time}*\n`;
            for (const [cat, cmds] of categories) {
                t += `┃━━ *${cat.toUpperCase()}* ━━◆◆\n`;
                for (const c of cmds)
                    t += commandLine(c, prefix, '¤');
            }
            t += `╔══════════════════════════════════════╗
║          ✦ MY INTRODUCTION ✦         ║
╠══════════════════════════════════════╣
║ 👤 Name       : Rafsan Talukder      ║
║ 🎂 Age        : 19                   ║
║ 🎓 Class      : 2nd Year             ║
║ 📍 From       : Sylhet, Bangladesh   ║
║ 💼 Profession : Bot Creator & Editor ║
║ 🤖 Skills     : Bot Development      ║
║ 🎨 Hobby      : AI Photo Editing     ║
║ 💻 Learning   : Programming & AI     ║
║ 🌟 Goal       : Become a Professional║
║                 Bot Developer        ║
║ ❤️ Status     : Always Learning      ║
╠══════════════════════════════════════╣
║     Thanks For Visiting My Profile!  ║
║            Have a Nice Day! 💖        ║
╚══════════════════════════════════════╝`;
            return t;
        }
    },
    {
        render({ _title, info, categories, prefix }) {
            let t = `╭────────────────────────────╮
 │              🚀 Rafsan-X 🚀
 │             Concact:+8801787638926
  ╰────────────────────────────╯\n`;
            t += ` | ● *Bot: ${info.bot}*\n`;
            t += ` | ● *Prefixes: ${info.prefix}*\n`;
            t += ` | ● *Plugins: ${info.total}*\n`;
            t += ` | ● *Version: ${info.version}*\n`;
            t += ` | ● *Time: ${info.time}*\n`;
            for (const [cat, cmds] of categories) {
                t += ` |───⬣ *${cat.toUpperCase()}* ──⬣\n`;
                for (const c of cmds)
                    t += commandLine(c, prefix, '●');
            }
            t += `╔══════════════════════════════════════╗
║          ✦ MY INTRODUCTION ✦         ║
╠══════════════════════════════════════╣
║ 👤 Name       : Rafsan Talukder      ║
║ 🎂 Age        : 19                   ║
║ 🎓 Class      : 2nd Year             ║
║ 📍 From       : Sylhet, Bangladesh   ║
║ 💼 Profession : Bot Creator & Editor ║
║ 🤖 Skills     : Bot Development      ║
║ 🎨 Hobby      : AI Photo Editing     ║
║ 💻 Learning   : Programming & AI     ║
║ 🌟 Goal       : Become a Professional║
║                 Bot Developer        ║
║ ❤️ Status     : Always Learning      ║
╠══════════════════════════════════════╣
║     Thanks For Visiting My Profile!  ║
║            Have a Nice Day! 💖        ║
╚══════════════════════════════════════╝`;
            return t;
        }
    }
];
const pick = () => premiumMenuStyle;
export default {
    command: 'menu',
    aliases: ['help', 'commands', 'h', 'list'],
    category: 'general',
    description: 'Show all commands',
    usage: '.menu [command]',
    async handler(sock, message, args, context) {
        const { chatId, channelInfo } = context;
        const prefix = config.prefixes[0];
        const scopedSettings = getBotSettings(sock);
        const imagePath = scopedSettings.menuImage && fs.existsSync(scopedSettings.menuImage) ? scopedSettings.menuImage : path.join(process.cwd(), 'assets/thumb.png');
        const videoPath = scopedSettings.menuVideo && fs.existsSync(scopedSettings.menuVideo) ? scopedSettings.menuVideo : path.join(process.cwd(), 'assets/menu.mp4');
        const songPath = scopedSettings.menuSong && fs.existsSync(scopedSettings.menuSong) ? scopedSettings.menuSong : path.join(process.cwd(), 'assets/menu.mp3');
        if (args.length) {
            const searchTerm = args[0].toLowerCase();
            let cmd = commandHandler.commands.get(searchTerm);
            if (!cmd && commandHandler.aliases.has(searchTerm)) {
                const mainCommand = commandHandler.aliases.get(searchTerm);
                cmd = commandHandler.commands.get(mainCommand);
            }
            if (!cmd) {
                return sock.sendMessage(chatId, {
                    text: `❌ Command "${args[0]}" not found.\n\nUse ${prefix}menu to see all commands.`,
                    ...channelInfo
                }, { quoted: message });
            }
            const text = `╭━━━━━━━━━━━━━━⬣
┃ 📌 *COMMAND INFO*
┃
┃ ⚡ *Command:* ${prefix}${cmd.command}
┃ 📝 *Desc:* ${cmd.description || 'No description'}
┃ 📖 *Usage:* ${cmd.usage || `${prefix}${cmd.command}`}
┃ 🏷️ *Category:* ${cmd.category || 'misc'}
┃ 🔖 *Aliases:* ${cmd.aliases?.length ? cmd.aliases.map((a) => `\`${prefix}${a}\``).join('  ') : 'None'}
┃
╰━━━━━━━━━━━━━━⬣`;
            if (fs.existsSync(imagePath)) {
                return sock.sendMessage(chatId, {
                    image: { url: imagePath },
                    caption: text,
                    ...channelInfo
                }, { quoted: message });
            }
            return sock.sendMessage(chatId, { text, ...channelInfo }, { quoted: message });
        }
        const style = pick(menuStyles);
        const text = style.render({
            title: config.botName,
            prefix,
            info: {
                bot: config.botName,
                prefix: config.prefixes.join(', '),
                total: commandHandler.commands.size,
                version: config.version || "7.1.0",
                time: formatTime()
            },
            categories: commandHandler.categories
        });
        // Alternate menu media on every .menu call: IMAGE -> VIDEO -> IMAGE -> VIDEO...
        const stateFile = sessionMenuStatePath(sock);
        let state = { next: 'image' };
        try { if (fs.existsSync(stateFile)) state = { ...state, ...JSON.parse(fs.readFileSync(stateFile, 'utf8')) }; } catch {}
        const wantImage = state.next !== 'video';
        const mediaDivider = '\n╭──────── MENU MEDIA ────────╮\n│  🖼️ IMAGE  │  🎬 VIDEO  │\n╰────────────────────────────╯\n';
        if (wantImage && fs.existsSync(imagePath)) {
            await sock.sendMessage(chatId, { image: { url: imagePath }, caption: text + mediaDivider + '🖼️ *Current:* MENU IMAGE', contextInfo: MENU_CONTEXT_INFO }, { quoted: message });
            state.next = 'video';
        } else if (!wantImage && fs.existsSync(videoPath)) {
            await sock.sendMessage(chatId, { video: { url: videoPath }, caption: text + mediaDivider + '🎬 *Current:* MENU VIDEO', mimetype: 'video/mp4', gifPlayback: false, contextInfo: MENU_CONTEXT_INFO }, { quoted: message });
            state.next = 'image';
        } else if (fs.existsSync(imagePath)) {
            await sock.sendMessage(chatId, { image: { url: imagePath }, caption: text + mediaDivider + '🖼️ *Current:* MENU IMAGE', contextInfo: MENU_CONTEXT_INFO }, { quoted: message });
            state.next = 'video';
        } else if (fs.existsSync(videoPath)) {
            await sock.sendMessage(chatId, { video: { url: videoPath }, caption: text + mediaDivider + '🎬 *Current:* MENU VIDEO', mimetype: 'video/mp4', contextInfo: MENU_CONTEXT_INFO }, { quoted: message });
            state.next = 'image';
        } else {
            await sock.sendMessage(chatId, { text: text + mediaDivider, contextInfo: MENU_CONTEXT_INFO }, { quoted: message });
        }
        fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
        // Optional menu MP3: add assets/menu.mp3 and it will be sent with every .menu call.
        if (fs.existsSync(songPath)) {
            try {
                await sock.sendMessage(chatId, { audio: { url: songPath }, mimetype: 'audio/mpeg', fileName: 'RAFSAN-X2.0-menu.mp3' }, { quoted: message });
            } catch (e) {
                console.error('[MENU MP3]', e?.message || e);
            }
        }
    }
};
/*****************************************************************************
 *                                                                           *
 *                     Developed By Rafsan-X                                *
 *                                                                           *
 *  🌐  GitHub   : https://github.com/𝙓𝙖𝙛𝙨𝙖𝙣 𝙓 𝙩𝙖𝙘𝙝                         *
 *  ▶️  YouTube  : https://youtube.com/@Rafsan-X                       *
 *  💬  WhatsApp : https://whatsapp.com/channel/0029VbDJBx56buMRAYI5wW2U     *
 *                                                                           *
 *    © 2026 𝙓𝙖𝙛𝙨𝙖𝙣 𝙓 𝙩𝙖𝙘𝙝. All rights reserved.                            *
 *                                                                           *
 *    Description: This file is part of the Rafsan-X Project.                 *
 *                 Unauthorized copying or distribution is prohibited.       *
 *                                                                           *
 *****************************************************************************/
