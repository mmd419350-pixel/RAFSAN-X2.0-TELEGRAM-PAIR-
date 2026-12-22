import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'titlecase',
    category: 'ultimate-tools',
    description: 'Ultimate utility: titlecase',
    usage: '.titlecase <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('titlecase', sock, message, args, context);
    }
};
