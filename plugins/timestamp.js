import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'timestamp',
    category: 'ultimate-tools',
    description: 'Ultimate utility: timestamp',
    usage: '.timestamp <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('timestamp', sock, message, args, context);
    }
};
