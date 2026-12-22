import axios from 'axios';
import { ttdl, igdl } from 'ruhend-scraper';
import config from '../config.js';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const DEFAULT_HEADERS = { 'User-Agent': UA, Accept: '*/*' };

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const asString = (v) => typeof v === 'string' && /^https?:\/\//i.test(v) ? v : null;
const firstUrl = (...values) => values.flat(Infinity).map(asString).find(Boolean) || null;

export function cleanFileName(value = 'media') {
  return String(value)
    .replace(/[\\/:*?"<>|\x00-\x1F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120) || 'media';
}

async function getJson(url, options = {}, attempts = 2) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await axios.get(url, {
        timeout: 30000,
        maxRedirects: 8,
        headers: DEFAULT_HEADERS,
        validateStatus: (s) => s >= 200 && s < 500,
        ...options
      });
    } catch (error) {
      lastError = error;
      if (i + 1 < attempts) await sleep(700 * (i + 1));
    }
  }
  throw lastError || new Error('Request failed');
}

export async function downloadBuffer(url, options = {}) {
  const response = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: options.timeout || 60000,
    maxContentLength: options.maxContentLength || 90 * 1024 * 1024,
    maxBodyLength: options.maxBodyLength || 90 * 1024 * 1024,
    headers: { ...DEFAULT_HEADERS, ...(options.headers || {}) },
    validateStatus: (s) => s >= 200 && s < 400
  });
  const buffer = Buffer.from(response.data);
  if (!buffer.length) throw new Error('Remote media is empty.');
  return buffer;
}

export async function resolveYouTubeAudio(youtubeUrl) {
  const endpoint = config.mediaApis?.youtubeAudio || 'https://api.neosoft.best/api/downloader/youtube';
  const response = await getJson(`${endpoint}?url=${encodeURIComponent(youtubeUrl)}`, { timeout: 60000 });
  const root = response?.data || {};
  const data = root?.data || root?.result || root;
  const download = firstUrl(
    root.download,
    data.download,
    data.url,
    data.audio,
    data.audioUrl,
    data.downloadUrl,
    data.result?.download,
    data.result?.url
  );
  if (!download) throw new Error(root?.message || data?.message || 'No playable audio URL was returned.');
  return {
    url: download,
    title: data.title || root.title || 'Song',
    thumbnail: firstUrl(data.thumbnail, root.thumbnail),
    duration: data.duration || root.duration || null,
    filename: `${cleanFileName(data.title || root.title || 'Song')}.mp3`
  };
}

export async function resolveTikTok(url) {
  // API copied/adapted from Xafsan-xmd, with ruhend-scraper as a second fallback.
  const endpoint = config.mediaApis?.tiktok || 'https://api.siputzx.my.id/api/d/tiktok';
  try {
    const response = await getJson(`${endpoint}?url=${encodeURIComponent(url)}`, {
      timeout: 25000,
      headers: { ...DEFAULT_HEADERS, Referer: 'https://www.tiktok.com/' }
    });
    const root = response?.data || {};
    const data = root?.data || root?.result || root;
    const videoUrl = firstUrl(
      data?.urls,
      data?.nowatermark,
      data?.noWatermark,
      data?.video_url,
      data?.download_url,
      data?.video?.noWatermark,
      data?.video?.url,
      data?.url,
      data?.download,
      root?.url,
      root?.download
    );
    if (videoUrl) {
      return {
        videoUrl,
        audioUrl: firstUrl(data?.audio, data?.audio_url, data?.music, data?.music_url),
        title: data?.metadata?.title || data?.title || data?.description || 'TikTok Video'
      };
    }
  } catch (error) {
    console.error('[MEDIA/TIKTOK] Siputzx:', error.message);
  }

  try {
    const result = await ttdl(url);
    const list = Array.isArray(result) ? result : (result?.data || result?.result || []);
    const item = Array.isArray(list) ? list.find((x) => firstUrl(x?.url, x?.download, x?.video)) : null;
    const videoUrl = firstUrl(item?.url, item?.download, item?.video, item?.videoUrl);
    if (videoUrl) {
      return { videoUrl, audioUrl: firstUrl(item?.audio, item?.music), title: item?.title || 'TikTok Video' };
    }
  } catch (error) {
    console.error('[MEDIA/TIKTOK] ttdl fallback:', error.message);
  }
  throw new Error('No downloadable TikTok video was returned by the available providers.');
}

export async function resolveFacebook(url) {
  let resolvedUrl = url;
  try {
    const response = await axios.get(url, { timeout: 15000, maxRedirects: 10, headers: DEFAULT_HEADERS });
    const finalUrl = response?.request?.res?.responseUrl;
    if (typeof finalUrl === 'string' && finalUrl.startsWith('http')) resolvedUrl = finalUrl;
  } catch {}

  // Xafsan-xmd provider first.
  try {
    const endpoint = config.mediaApis?.facebook || 'https://api.hanggts.xyz/download/facebook';
    const response = await getJson(`${endpoint}?url=${encodeURIComponent(resolvedUrl)}`, { timeout: 30000 });
    const root = response?.data || {};
    const result = root?.result || root?.data || root;
    const media = result?.media || result?.result?.media;
    const videoUrl = firstUrl(
      media?.video_hd,
      media?.video_sd,
      result?.video_hd,
      result?.video_sd,
      result?.url,
      result?.download,
      result?.video,
      root?.url,
      root?.download,
      root?.video
    );
    if (videoUrl) return { videoUrl, title: result?.info?.title || result?.title || root?.title || 'Facebook Video' };
  } catch (error) {
    console.error('[MEDIA/FACEBOOK] Hanggts:', error.message);
  }

  // Existing provider kept as fallback so the command does not depend on one API.
  try {
    const endpoint = config.mediaApis?.facebookFallback || 'https://gtech-api-xtp1.onrender.com/api/download/fb';
    const key = config.mediaApiKeys?.facebook || 'APIKEY';
    const response = await getJson(`${endpoint}?url=${encodeURIComponent(url)}&apikey=${encodeURIComponent(key)}`, { timeout: 30000 });
    const root = response?.data || {};
    const videos = root?.data?.data;
    if (Array.isArray(videos) && videos.length) {
      const sorted = [...videos].sort((a, b) => (parseInt(b?.resolution, 10) || 0) - (parseInt(a?.resolution, 10) || 0));
      const selected = sorted.find((x) => asString(x?.url)) || sorted[0];
      const videoUrl = firstUrl(selected?.url);
      if (videoUrl) return { videoUrl, title: selected?.title || root?.title || 'Facebook Video' };
    }
  } catch (error) {
    console.error('[MEDIA/FACEBOOK] fallback:', error.message);
  }

  throw new Error('No downloadable Facebook video was returned. The post may be private or unavailable.');
}

export async function resolveInstagram(url) {
  const result = await igdl(url);
  const list = Array.isArray(result) ? result : (result?.data || result?.result || []);
  const media = Array.isArray(list) ? list : [];
  const seen = new Set();
  const unique = media.filter((item) => {
    const u = firstUrl(item?.url);
    if (!u || seen.has(u)) return false;
    seen.add(u);
    return true;
  }).slice(0, 20);
  if (!unique.length) throw new Error('No Instagram media found. The post may be private or unavailable.');
  return unique.map((item) => ({
    url: firstUrl(item?.url),
    type: item?.type === 'video' || /\.mp4(?:\?|$)/i.test(item?.url || '') ? 'video' : 'image'
  }));
}

export async function resolveSnapchat(url) {
  const endpoint = config.mediaApis?.snapchat || 'https://discardapi.dpdns.org/api/dl/snapchat';
  const response = await getJson(`${endpoint}?apikey=${encodeURIComponent(config.mediaApiKeys?.snapchat || 'guru')}&url=${encodeURIComponent(url)}`, { timeout: 30000 });
  const root = response?.data || {};
  const list = Array.isArray(root?.result) ? root.result : (Array.isArray(root?.data) ? root.data : []);
  const media = [];
  for (const item of list) {
    const video = firstUrl(item?.video, item?.videoUrl, item?.url);
    const image = firstUrl(item?.image, item?.imageUrl);
    if (video) media.push({ type: 'video', url: video });
    if (image) media.push({ type: 'image', url: image });
  }
  if (!media.length) throw new Error('No Snapchat media found for this URL.');
  return media;
}
