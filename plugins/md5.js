import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'md5',
    category: 'ultimate-tools',
    description: 'Ultimate utility: md5',
    usage: '.md5 <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('md5', sock, message, args, context);
    }
};
