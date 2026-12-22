import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'pickone',
    category: 'ultimate-tools',
    description: 'Ultimate utility: pickone',
    usage: '.pickone <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('pickone', sock, message, args, context);
    }
};
