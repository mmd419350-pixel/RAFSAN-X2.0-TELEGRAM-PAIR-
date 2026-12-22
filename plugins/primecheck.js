import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'primecheck',
    category: 'ultimate-tools',
    description: 'Ultimate utility: primecheck',
    usage: '.primecheck <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('primecheck', sock, message, args, context);
    }
};
