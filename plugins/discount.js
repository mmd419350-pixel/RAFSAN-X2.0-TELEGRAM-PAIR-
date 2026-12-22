import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'discount',
    category: 'ultimate-tools',
    description: 'Ultimate utility: discount',
    usage: '.discount <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('discount', sock, message, args, context);
    }
};
