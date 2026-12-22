import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'sha1',
    category: 'ultimate-tools',
    description: 'Ultimate utility: sha1',
    usage: '.sha1 <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('sha1', sock, message, args, context);
    }
};
