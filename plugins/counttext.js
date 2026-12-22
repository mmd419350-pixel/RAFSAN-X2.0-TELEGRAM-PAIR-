import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'counttext',
    category: 'ultimate-tools',
    description: 'Ultimate utility: counttext',
    usage: '.counttext <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('counttext', sock, message, args, context);
    }
};
