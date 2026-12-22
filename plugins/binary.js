import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'binary',
    category: 'ultimate-tools',
    description: 'Ultimate utility: binary',
    usage: '.binary <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('binary', sock, message, args, context);
    }
};
