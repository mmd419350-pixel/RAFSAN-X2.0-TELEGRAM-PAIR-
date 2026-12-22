import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'urlencode2',
    category: 'ultimate-tools',
    description: 'Ultimate utility: urlencode2',
    usage: '.urlencode2 <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('urlencode2', sock, message, args, context);
    }
};
