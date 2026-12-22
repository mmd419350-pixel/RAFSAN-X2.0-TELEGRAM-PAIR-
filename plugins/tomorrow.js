import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'tomorrow',
    category: 'ultimate-tools',
    description: 'Ultimate utility: tomorrow',
    usage: '.tomorrow <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('tomorrow', sock, message, args, context);
    }
};
