import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'textwords',
    category: 'ultimate-tools',
    description: 'Count words in supplied text',
    usage: '.textwords <text>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('wordcount', sock, message, args, context);
    }
};
