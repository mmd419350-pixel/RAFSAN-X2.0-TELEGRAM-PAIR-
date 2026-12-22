import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'sha256',
    category: 'ultimate-tools',
    description: 'Ultimate utility: sha256',
    usage: '.sha256 <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('sha256', sock, message, args, context);
    }
};
