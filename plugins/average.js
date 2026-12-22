import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'average',
    category: 'ultimate-tools',
    description: 'Ultimate utility: average',
    usage: '.average <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('average', sock, message, args, context);
    }
};
