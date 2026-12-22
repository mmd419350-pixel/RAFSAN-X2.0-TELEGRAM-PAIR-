import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'anagram',
    category: 'ultimate-tools',
    description: 'Ultimate utility: anagram',
    usage: '.anagram <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('anagram', sock, message, args, context);
    }
};
