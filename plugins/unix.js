import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'unix',
    category: 'ultimate-tools',
    description: 'Ultimate utility: unix',
    usage: '.unix <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('unix', sock, message, args, context);
    }
};
