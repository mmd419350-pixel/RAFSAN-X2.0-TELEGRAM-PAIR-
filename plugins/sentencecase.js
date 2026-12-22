import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'sentencecase',
    category: 'ultimate-tools',
    description: 'Ultimate utility: sentencecase',
    usage: '.sentencecase <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('sentencecase', sock, message, args, context);
    }
};
