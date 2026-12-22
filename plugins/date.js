import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'date',
    category: 'ultimate-tools',
    description: 'Ultimate utility: date',
    usage: '.date <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('date', sock, message, args, context);
    }
};
