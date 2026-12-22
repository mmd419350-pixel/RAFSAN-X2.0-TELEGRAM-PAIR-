import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'percentage',
    category: 'ultimate-tools',
    description: 'Ultimate utility: percentage',
    usage: '.percentage <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('percentage', sock, message, args, context);
    }
};
