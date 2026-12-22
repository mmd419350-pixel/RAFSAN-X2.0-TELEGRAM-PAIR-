import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'unmorse',
    category: 'ultimate-tools',
    description: 'Ultimate utility: unmorse',
    usage: '.unmorse <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('unmorse', sock, message, args, context);
    }
};
