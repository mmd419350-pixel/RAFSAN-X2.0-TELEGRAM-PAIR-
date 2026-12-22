import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'today',
    category: 'ultimate-tools',
    description: 'Ultimate utility: today',
    usage: '.today <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('today', sock, message, args, context);
    }
};
