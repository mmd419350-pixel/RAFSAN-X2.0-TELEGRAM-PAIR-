import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'dedupe',
    category: 'ultimate-tools',
    description: 'Ultimate utility: dedupe',
    usage: '.dedupe <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('dedupe', sock, message, args, context);
    }
};
