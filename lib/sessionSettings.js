import fs from 'fs';
import path from 'path';

function safeKey(value) {
    return String(value || 'main').replace(/[^0-9A-Za-z._-]/g, '_').slice(0, 120) || 'main';
}

export function getSessionKey(sock) {
    return safeKey(sock?.sessionKey || sock?.user?.id?.split(':')[0] || 'main');
}

function sessionDir(sock) {
    return path.join(process.cwd(), 'data', 'sessions', getSessionKey(sock));
}

function settingsFile(sock) {
    return path.join(sessionDir(sock), 'botsettings.json');
}

const DEFAULTS = {
    botName: 'RAFSAN-X2.0',
    menuImage: 'assets/thumb.png',
    menuVideo: 'assets/menu.mp4',
    menuSong: 'assets/menu.mp3'
};

export function getBotSettings(sock) {
    const file = settingsFile(sock);
    try {
        if (!fs.existsSync(file)) return { ...DEFAULTS };
        return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(file, 'utf8')) };
    } catch {
        return { ...DEFAULTS };
    }
}

export function saveBotSettings(patch = {}, sock) {
    const dir = sessionDir(sock);
    fs.mkdirSync(dir, { recursive: true });
    const current = getBotSettings(sock);
    const next = { ...current, ...patch };
    fs.writeFileSync(settingsFile(sock), JSON.stringify(next, null, 2));
    return next;
}

export function sessionAssetPath(sock, kind) {
    const dir = path.join(sessionDir(sock), 'assets');
    fs.mkdirSync(dir, { recursive: true });
    return path.join(dir, kind === 'image' ? 'menu.png' : kind === 'video' ? 'menu.mp4' : 'menu.mp3');
}

export function sessionMenuStatePath(sock) {
    const dir = sessionDir(sock);
    fs.mkdirSync(dir, { recursive: true });
    return path.join(dir, 'menuMediaState.json');
}
