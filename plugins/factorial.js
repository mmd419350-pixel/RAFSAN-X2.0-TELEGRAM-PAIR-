import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'factorial',
    category: 'ultimate-tools',
    description: 'Ultimate utility: factorial',
    usage: '.factorial <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('factorial', sock, message, args, context);
    }
};
