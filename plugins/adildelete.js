import store from '../lib/lightweight_store.js';

async function readState() {
    return (await store.getSetting('global', 'antiGroupStatus')) || {};
}
async function writeState(state) {
    await store.saveSetting('global', 'antiGroupStatus', state);
}
export default {
    command: 'adildelete',
    aliases: ['adildel'],
    category: 'admin',
    description: 'Delete WhatsApp group Status/Story mention cards',
    usage: '.adildelete on|off|status',
    groupOnly: true,
    adminOnly: true,
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const action = String(args[0] || 'status').toLowerCase();
        if (!['on', 'off', 'status'].includes(action)) {
            return sock.sendMessage(chatId, { text: '🧹 Use `.adildelete on`, `.adildelete off` or `.adildelete status`.' }, { quoted: message });
        }
        const state = await readState();
        if (action === 'status') {
            return sock.sendMessage(chatId, { text: `🧹 *ADILDELETE:* ${state[chatId] ? '🟢 ON' : '🔴 OFF'}` }, { quoted: message });
        }
        state[chatId] = action === 'on';
        await writeState(state);
        return sock.sendMessage(chatId, {
            text: `🧹 *ADILDELETE ${action === 'on' ? 'ON 🟢' : 'OFF 🔴'}*\n${action === 'on' ? 'WhatsApp Status/Story group-mention cards posted in this group will be deleted automatically.' : 'Status/Story mention deletion is disabled.'}`
        }, { quoted: message });
    }
};
