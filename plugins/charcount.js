import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'charcount',
    category: 'ultimate-tools',
    description: 'Ultimate utility: charcount',
    usage: '.charcount <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('charcount', sock, message, args, context);
    }
};
