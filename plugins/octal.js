import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'octal',
    category: 'ultimate-tools',
    description: 'Ultimate utility: octal',
    usage: '.octal <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('octal', sock, message, args, context);
    }
};
