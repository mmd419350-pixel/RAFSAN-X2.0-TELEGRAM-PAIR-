import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'decimal',
    category: 'ultimate-tools',
    description: 'Ultimate utility: decimal',
    usage: '.decimal <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('decimal', sock, message, args, context);
    }
};
