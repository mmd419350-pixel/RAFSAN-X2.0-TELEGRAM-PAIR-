import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'uppercase',
    category: 'ultimate-tools',
    description: 'Ultimate utility: uppercase',
    usage: '.uppercase <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('uppercase', sock, message, args, context);
    }
};
