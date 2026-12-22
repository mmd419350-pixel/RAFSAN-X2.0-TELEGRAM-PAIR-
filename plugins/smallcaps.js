import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'smallcaps',
    category: 'ultimate-tools',
    description: 'Ultimate utility: smallcaps',
    usage: '.smallcaps <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('smallcaps', sock, message, args, context);
    }
};
