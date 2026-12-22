import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'linecount',
    category: 'ultimate-tools',
    description: 'Ultimate utility: linecount',
    usage: '.linecount <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('linecount', sock, message, args, context);
    }
};
