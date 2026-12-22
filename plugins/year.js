import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'year',
    category: 'ultimate-tools',
    description: 'Ultimate utility: year',
    usage: '.year <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('year', sock, message, args, context);
    }
};
