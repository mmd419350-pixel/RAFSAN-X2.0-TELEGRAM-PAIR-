import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'palindrome',
    category: 'ultimate-tools',
    description: 'Ultimate utility: palindrome',
    usage: '.palindrome <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('palindrome', sock, message, args, context);
    }
};
