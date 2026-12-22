import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'fibonacci',
    category: 'ultimate-tools',
    description: 'Ultimate utility: fibonacci',
    usage: '.fibonacci <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('fibonacci', sock, message, args, context);
    }
};
