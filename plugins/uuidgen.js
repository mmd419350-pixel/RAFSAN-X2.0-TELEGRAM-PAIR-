import { handleUltimateTool } from '../lib/ultimateTools.js';

export default {
    command: 'uuidgen',
    category: 'ultimate-tools',
    description: 'Ultimate utility: uuidgen',
    usage: '.uuidgen <input>',
    cooldown: 1000,
    async handler(sock, message, args, context) {
        return handleUltimateTool('uuidgen', sock, message, args, context);
    }
};
