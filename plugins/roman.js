import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'roman',
    category: 'ultimate-tools',
    description: 'Ultimate utility: roman',
    usage: '.roman <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('roman', sock, message, args, context);
    }
};
