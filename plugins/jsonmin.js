import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'jsonmin',
    category: 'ultimate-tools',
    description: 'Ultimate utility: jsonmin',
    usage: '.jsonmin <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('jsonmin', sock, message, args, context);
    }
};
