import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'lowercase',
    category: 'ultimate-tools',
    description: 'Ultimate utility: lowercase',
    usage: '.lowercase <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('lowercase', sock, message, args, context);
    }
};
