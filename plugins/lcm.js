import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'lcm',
    category: 'ultimate-tools',
    description: 'Ultimate utility: lcm',
    usage: '.lcm <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('lcm', sock, message, args, context);
    }
};
