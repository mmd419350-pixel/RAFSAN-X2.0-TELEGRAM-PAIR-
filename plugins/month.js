import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'month',
    category: 'ultimate-tools',
    description: 'Ultimate utility: month',
    usage: '.month <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('month', sock, message, args, context);
    }
};
