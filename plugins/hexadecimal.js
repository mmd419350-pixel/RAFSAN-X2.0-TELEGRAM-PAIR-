import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'hexadecimal',
    category: 'ultimate-tools',
    description: 'Ultimate utility: hexadecimal',
    usage: '.hexadecimal <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('hexadecimal', sock, message, args, context);
    }
};
