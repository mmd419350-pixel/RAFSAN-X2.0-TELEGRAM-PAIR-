import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'randomnumber',
    category: 'ultimate-tools',
    description: 'Ultimate utility: randomnumber',
    usage: '.randomnumber <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('randomnumber', sock, message, args, context);
    }
};
