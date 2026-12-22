import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'shuffletext',
    category: 'ultimate-tools',
    description: 'Ultimate utility: shuffletext',
    usage: '.shuffletext <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('shuffletext', sock, message, args, context);
    }
};
