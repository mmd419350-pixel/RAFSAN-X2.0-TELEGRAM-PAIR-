import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'reverseword',
    category: 'ultimate-tools',
    description: 'Ultimate utility: reverseword',
    usage: '.reverseword <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('reverseword', sock, message, args, context);
    }
};
