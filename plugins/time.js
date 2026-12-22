import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'time',
    category: 'ultimate-tools',
    description: 'Ultimate utility: time',
    usage: '.time <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('time', sock, message, args, context);
    }
};
