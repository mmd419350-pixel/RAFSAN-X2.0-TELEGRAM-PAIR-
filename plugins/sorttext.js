import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'sorttext',
    category: 'ultimate-tools',
    description: 'Ultimate utility: sorttext',
    usage: '.sorttext <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('sorttext', sock, message, args, context);
    }
};
