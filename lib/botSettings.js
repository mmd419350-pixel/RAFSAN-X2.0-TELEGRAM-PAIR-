import config from '../config.js';
import { getBotSettings as getScopedBotSettings, saveBotSettings as saveScopedBotSettings } from './sessionSettings.js';

export function getBotSettings(sock) {
    return getScopedBotSettings(sock);
}

export function saveBotSettings(patch = {}, sock) {
    return saveScopedBotSettings(patch, sock);
}

export function applyBotSettings() {
    return getScopedBotSettings({ sessionKey: 'main' });
}

export { config };
