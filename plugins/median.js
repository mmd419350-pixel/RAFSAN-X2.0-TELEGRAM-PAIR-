import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'median',
    category: 'ultimate-tools',
    description: 'Ultimate utility: median',
    usage: '.median <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('median', sock, message, args, context);
    }
};
