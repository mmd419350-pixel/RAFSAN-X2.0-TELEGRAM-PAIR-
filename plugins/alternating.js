import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'alternating',
    category: 'ultimate-tools',
    description: 'Ultimate utility: alternating',
    usage: '.alternating <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('alternating', sock, message, args, context);
    }
};
