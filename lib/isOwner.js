import config from '../config.js';
import { isSudo } from './index.js';
function cleanJid(jid){return jid?String(jid).split(':')[0].split('@')[0].replace(/\D/g,''):'';}
function allowedNumbers(){return new Set([cleanJid(config.ownerNumber),...(Array.isArray(config.sudoNumbers)?config.sudoNumbers.map(cleanJid):[])].filter(Boolean));}
export async function isOwnerOrSudo(senderId,sock=null,chatId=null){const allowed=allowedNumbers();if(allowed.has(cleanJid(senderId)))return true;try{if(await isSudo(senderId))return true;}catch{}if(sock&&chatId?.endsWith('@g.us')){try{const meta=await sock.groupMetadata(chatId);const p=(meta?.participants||[]).find(x=>x.id===senderId||x.lid===senderId||cleanJid(x.id)===cleanJid(senderId)||cleanJid(x.lid)===cleanJid(senderId));if(p){for(const c of [p.id,p.phoneNumber,p.jid]){if(allowed.has(cleanJid(c)))return true;try{if(await isSudo(c))return true;}catch{}}}}catch{}}return false;}
export function isOwnerOnly(senderId){return cleanJid(senderId)===cleanJid(config.ownerNumber);}
export async function isMainOwner(senderId,sock=null,chatId=null){if(isOwnerOnly(senderId))return true;if(!sock||!chatId?.endsWith('@g.us'))return false;try{const meta=await sock.groupMetadata(chatId);const p=(meta?.participants||[]).find(x=>x.id===senderId||x.lid===senderId||cleanJid(x.id)===cleanJid(senderId)||cleanJid(x.lid)===cleanJid(senderId));return !!p&&cleanJid(p.id||p.phoneNumber)===cleanJid(config.ownerNumber);}catch{return false;}}
export async function getCleanName(jid,sock){if(!jid)return 'Unknown';const n=cleanJid(jid);try{if(sock){const c=await sock.onWhatsApp(jid);if(c?.[0]?.exists)return n;}}catch{}return n;}
export { cleanJid };
export default isOwnerOrSudo;
