import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'yesterday',
    category: 'ultimate-tools',
    description: 'Ultimate utility: yesterday',
    usage: '.yesterday <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('yesterday', sock, message, args, context);
    }
};
