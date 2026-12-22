import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'coinflip',
    category: 'ultimate-tools',
    description: 'Ultimate utility: coinflip',
    usage: '.coinflip <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('coinflip', sock, message, args, context);
    }
};
