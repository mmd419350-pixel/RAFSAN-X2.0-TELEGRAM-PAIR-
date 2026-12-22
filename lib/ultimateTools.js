import crypto from 'node:crypto';

const MORSE = {
  A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',
  K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',
  U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',
  '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....',
  '6':'-....','7':'--...','8':'---..','9':'----.',' ':'/'
};
const reverseMorse = Object.fromEntries(Object.entries(MORSE).map(([k,v]) => [v,k]));
const words = (s) => s.trim() ? s.trim().split(/\s+/u) : [];
const median = (a) => { const b=[...a].sort((x,y)=>x-y); return b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2; };
const gcd = (a,b) => { a=Math.abs(a); b=Math.abs(b); while(b){[a,b]=[b,a%b];} return a; };
const fmt = (n) => Number.isInteger(n) ? String(n) : String(Number(n.toFixed(8)));
function runTool(name, input) {
  const s = input.trim();
  const nums = s.split(/[,\s]+/).filter(Boolean).map(Number);
  const now = new Date();
  switch(name) {
    case 'date': case 'today': return `📅 ${now.toLocaleDateString('en-GB',{weekday:'long',day:'2-digit',month:'long',year:'numeric',timeZone:'Asia/Dhaka'})}`;
    case 'time': return `🕒 ${now.toLocaleTimeString('en-GB',{hour12:true,timeZone:'Asia/Dhaka'})} (Asia/Dhaka)`;
    case 'tomorrow': { const d=new Date(now); d.setDate(d.getDate()+1); return `📅 ${d.toLocaleDateString('en-GB',{weekday:'long',day:'2-digit',month:'long',year:'numeric',timeZone:'Asia/Dhaka'})}`; }
    case 'yesterday': { const d=new Date(now); d.setDate(d.getDate()-1); return `📅 ${d.toLocaleDateString('en-GB',{weekday:'long',day:'2-digit',month:'long',year:'numeric',timeZone:'Asia/Dhaka'})}`; }
    case 'month': return `🗓️ ${now.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'Asia/Dhaka'})}`;
    case 'year': return `📆 Current year: ${now.getFullYear()}`;
    case 'timestamp': case 'unix': return `⏱️ Unix timestamp: ${Math.floor(Date.now()/1000)}\nMilliseconds: ${Date.now()}`;
    case 'counttext': return `🔢 Characters: ${[...s].length}\nWords: ${words(s).length}\nLines: ${s ? s.split(/\r?\n/).length : 0}`;
    case 'wordcount': return `📝 Word count: ${words(s).length}`;
    case 'charcount': return `🔠 Characters: ${[...s].length} (with spaces)`;
    case 'linecount': return `📄 Lines: ${s ? s.split(/\r?\n/).length : 0}`;
    case 'reverseword': return [...s].reverse().join('');
    case 'uppercase': return s.toLocaleUpperCase();
    case 'lowercase': return s.toLocaleLowerCase();
    case 'titlecase': return s.toLocaleLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_,a,b)=>a+b.toLocaleUpperCase());
    case 'sentencecase': return s.toLocaleLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, x=>x.toLocaleUpperCase());
    case 'alternating': return [...s].map((c,i)=>i%2?c.toLocaleLowerCase():c.toLocaleUpperCase()).join('');
    case 'smallcaps': return s.replace(/[a-z]/gi,c=>({'a':'ᴀ','b':'ʙ','c':'ᴄ','d':'ᴅ','e':'ᴇ','f':'ғ','g':'ɢ','h':'ʜ','i':'ɪ','j':'ᴊ','k':'ᴋ','l':'ʟ','m':'ᴍ','n':'ɴ','o':'ᴏ','p':'ᴘ','q':'ǫ','r':'ʀ','s':'s','t':'ᴛ','u':'ᴜ','v':'ᴠ','w':'ᴡ','x':'x','y':'ʏ','z':'ᴢ'}[c.toLowerCase()]||c));
    case 'binary': { if(!s) throw Error('Provide text or a number.'); if(/^-?\d+$/.test(s)) return `${s}₁₀ = ${(BigInt(s)).toString(2)}₂`; return [...s].map(c=>c.codePointAt(0).toString(2).padStart(8,'0')).join(' '); }
    case 'decimal': { if(!/^[01]+$/.test(s)) throw Error('Use a binary number, e.g. .decimal 10101'); return `${s}₂ = ${BigInt('0b'+s).toString(10)}₁₀`; }
    case 'hexadecimal': { if(!/^-?\d+$/.test(s)) throw Error('Provide an integer.'); return `${s}₁₀ = ${BigInt(s).toString(16).toUpperCase()}₁₆`; }
    case 'octal': { if(!/^-?\d+$/.test(s)) throw Error('Provide an integer.'); return `${s}₁₀ = ${BigInt(s).toString(8)}₈`; }
    case 'roman': { let n=Number(s); if(!Number.isInteger(n)||n<1||n>3999) throw Error('Enter a whole number from 1 to 3999.'); let out=''; for(const [v,r] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]) while(n>=v){out+=r;n-=v;} return out; }
    case 'morse': return [...s.toUpperCase()].map(c=>MORSE[c]||'?').join(' ');
    case 'unmorse': return s.split(/\s+/).map(c=>c==='/'?' ':reverseMorse[c]||'�').join('');
    case 'jsonpretty': case 'jsonmin': { const obj=JSON.parse(s); return JSON.stringify(obj,null,name==='jsonpretty'?2:0); }
    case 'urlencode2': return encodeURIComponent(s);
    case 'sha256': case 'sha1': case 'md5': return crypto.createHash(name).update(s).digest('hex');
    case 'uuidgen': return crypto.randomUUID();
    case 'randomnumber': { const [a,b]=nums; if(nums.length!==2||!Number.isInteger(a)||!Number.isInteger(b)||b<a||b-a>1e9) throw Error('Usage: .randomnumber 1 100'); return `🎲 ${crypto.randomInt(a,b+1)}`; }
    case 'coinflip': return crypto.randomInt(0,2)?'🪙 Heads':'🪙 Tails';
    case 'pickone': { const opts=s.split('|').map(x=>x.trim()).filter(Boolean); if(opts.length<2) throw Error('Separate at least two choices with |'); return `🎯 My pick: ${opts[crypto.randomInt(0,opts.length)]}`; }
    case 'shuffletext': return [...s].sort(()=>Math.random()-.5).join('');
    case 'sorttext': return s.split(/\r?\n/).sort((a,b)=>a.localeCompare(b)).join('\n');
    case 'dedupe': return [...new Set(s.split(/\r?\n/))].join('\n');
    case 'palindrome': { const clean=s.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu,''); return clean=== [...clean].reverse().join('')?'✅ It is a palindrome.':'❌ It is not a palindrome.'; }
    case 'anagram': { const [a,b]=s.split('|'); if(!a||!b) throw Error('Usage: .anagram word one | word two'); const norm=x=>[...x.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')].sort().join(''); return norm(a)===norm(b)?'✅ Anagrams!':'❌ Not anagrams.'; }
    case 'percentage': { const [a,b]=nums; if(nums.length!==2||!nums.every(Number.isFinite)||b===0) throw Error('Usage: .percentage 25 200'); return `${fmt(a)} is ${fmt(a/b*100)}% of ${fmt(b)}.`; }
    case 'discount': { const [price,percent]=nums; if(nums.length!==2||!nums.every(Number.isFinite)||price<0||percent<0||percent>100) throw Error('Usage: .discount 1000 15'); return `Original: ${fmt(price)}\nDiscount: ${fmt(price*percent/100)}\nFinal price: ${fmt(price*(1-percent/100))}`; }
    case 'average': { if(nums.length<1||!nums.every(Number.isFinite)) throw Error('Usage: .average 10 20 30'); return `📊 Average: ${fmt(nums.reduce((a,b)=>a+b,0)/nums.length)}`; }
    case 'median': { if(nums.length<1||!nums.every(Number.isFinite)) throw Error('Usage: .median 10 20 30'); return `📊 Median: ${fmt(median(nums))}`; }
    case 'factorial': { let n=Number(s); if(!Number.isInteger(n)||n<0||n>170) throw Error('Use an integer from 0 to 170.'); let v=1; for(let i=2;i<=n;i++)v*=i; return `${n}! = ${v}`; }
    case 'fibonacci': { let n=Number(s); if(!Number.isInteger(n)||n<1||n>100) throw Error('Use n from 1 to 100.'); let a=0n,b=1n; const out=[]; for(let i=0;i<n;i++){out.push(a.toString());[a,b]=[b,a+b];} return out.join(', '); }
    case 'primecheck': { let n=Number(s); if(!Number.isSafeInteger(n)||n<2) throw Error('Enter an integer of 2 or greater.'); let prime=true; for(let i=2;i<=Math.sqrt(n);i++) if(n%i===0){prime=false;break;} return prime?`✅ ${n} is prime.`:`❌ ${n} is not prime.`; }
    case 'gcd': { if(nums.length!==2||!nums.every(Number.isSafeInteger)) throw Error('Usage: .gcd 24 36'); return `GCD = ${gcd(nums[0],nums[1])}`; }
    case 'lcm': { if(nums.length!==2||!nums.every(Number.isSafeInteger)) throw Error('Usage: .lcm 12 18'); const g=gcd(nums[0],nums[1]); return `LCM = ${g===0?0:Math.abs(nums[0]/g*nums[1])}`; }
    default: throw Error('Unknown tool.');
  }
}
export async function handleUltimateTool(name, sock, message, args, context) {
  const chatId=context?.chatId || message.key.remoteJid;
  try {
    const input=args.join(' ');
    const result=runTool(name,input);
    const output=String(result);
    const safeOutput=output.length>3500?`${output.slice(0,3450)}\n…(truncated)`:output;
    await sock.sendMessage(chatId,{text:`╭━━〔 ✨ RAFSAN-X ULTRA TOOLS 〕━━╮\n${safeOutput}\n╰━━〔 ⚡ ${name.toUpperCase()} 〕━━╯`,...(context?.channelInfo||{})},{quoted:message});
  } catch(error) {
    await sock.sendMessage(chatId,{text:`❌ ${error.message}\n\nUsage: .${name} <input>`,...(context?.channelInfo||{})},{quoted:message});
  }
}
