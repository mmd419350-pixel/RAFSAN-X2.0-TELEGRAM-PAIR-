import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'gcd',
    category: 'ultimate-tools',
    description: 'Ultimate utility: gcd',
    usage: '.gcd <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('gcd', sock, message, args, context);
    }
};
