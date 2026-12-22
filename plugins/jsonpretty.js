import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'jsonpretty',
    category: 'ultimate-tools',
    description: 'Ultimate utility: jsonpretty',
    usage: '.jsonpretty <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('jsonpretty', sock, message, args, context);
    }
};
