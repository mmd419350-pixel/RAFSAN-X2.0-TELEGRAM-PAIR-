import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'morse',
    category: 'ultimate-tools',
    description: 'Ultimate utility: morse',
    usage: '.morse <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('morse', sock, message, args, context);
    }
};
