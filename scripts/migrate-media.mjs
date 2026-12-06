#!/usr/bin/env node
// 媒体迁移工具：本地 images/ 目录 ↔ 腾讯云 COS media/ 前缀（幂等，可反复执行）。
//
// 用法（在项目根目录，先设置好 COS 环境变量，可直接复用 /etc/wildlife/wildlife.env 的内容）：
//   node scripts/migrate-media.mjs verify   校验模式（默认）：对比本地与 COS 的对象数量与大小
//   node scripts/migrate-media.mjs upload   上传模式：把本地缺失或大小不一致的文件上传到 COS
//   node scripts/migrate-media.mjs pull     回滚模式：把 COS 中存在但本地缺失的文件下载回本地
//
// 环境变量：WILDLIFE_DATA_DIR、WILDLIFE_COS_BUCKET、WILDLIFE_COS_REGION、
//   WILDLIFE_COS_PREFIX（默认 media/）、WILDLIFE_COS_SECRET_ID、WILDLIFE_COS_SECRET_KEY，
//   可选 WILDLIFE_COS_DOMAIN、WILDLIFE_COS_PROTOCOL。

import { readdir, readFile, writeFile, stat, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const directory = process.env.WILDLIFE_DATA_DIR ? new URL('file://' + process.env.WILDLIFE_DATA_DIR.replace(/\/$/, '') + '/') : new URL('.local/', root);
const images = new URL('images/', directory);
await mkdir(images, { recursive: true });

const bucket = process.env.WILDLIFE_COS_BUCKET;
const region = process.env.WILDLIFE_COS_REGION;
const prefix = process.env.WILDLIFE_COS_PREFIX || 'media/';
if (!bucket || !region) {
  console.error('请先设置 WILDLIFE_COS_BUCKET 与 WILDLIFE_COS_REGION 环境变量。');
  process.exit(1);
}

const { default: COS } = await import('cos-nodejs-sdk-v5');
const cos = new COS({
  SecretId: process.env.WILDLIFE_COS_SECRET_ID || '',
  SecretKey: process.env.WILDLIFE_COS_SECRET_KEY || '',
  Protocol: process.env.WILDLIFE_COS_PROTOCOL || 'https:',
  ...(process.env.WILDLIFE_COS_DOMAIN ? { Domain: process.env.WILDLIFE_COS_DOMAIN } : {}),
});
const call = (method, params) => new Promise((resolve, reject) => {
  cos[method](params, (error, data) => error ? reject(error) : resolve(data));
});
const keyOf = name => prefix + name;

// 按文件头识别常见媒体类型（服务端展示不依赖它，仅便于在 COS 控制台直接查看）。
function sniff(buffer) {
  if (buffer[0] === 0xFF && buffer[1] === 0xD8) return 'image/jpeg';
  if (buffer[0] === 0x1A && buffer[1] === 0x45 && buffer[2] === 0xDF && buffer[3] === 0xA3) return 'video/webm';
  if (buffer[4] === 0x66 && buffer[5] === 0x74 && buffer[6] === 0x79 && buffer[7] === 0x70) return 'video/mp4';
  if (buffer.slice(0, 4).toString() === 'RIFF' && buffer.slice(8, 12).toString() === 'WAVE') return 'audio/wav';
  if (buffer.slice(0, 4).toString() === 'OggS') return 'audio/ogg';
  if (buffer.slice(0, 3).toString() === 'ID3' || (buffer[0] === 0xFF && (buffer[1] & 0xE0) === 0xE0)) return 'audio/mpeg';
  return 'application/octet-stream';
}

async function listObjects() {
  const objects = [];
  let marker;
  do {
    const data = await call('getBucket', { Bucket: bucket, Region: region, Prefix: prefix, Marker: marker, MaxKeys: 1000 });
    for (const item of data.Contents || []) objects.push({ key: item.Key, size: Number(item.Size) });
    const truncated = data.IsTruncated === true || data.IsTruncated === 'true';
    marker = truncated ? (data.NextMarker || objects.at(-1)?.key) : undefined;
  } while (marker);
  return objects;
}

const localNames = (await readdir(images)).filter(name => /^[a-f0-9-]{36}$/.test(name));

async function main() {
  const mode = process.argv[2] || 'verify';
  const cosObjects = await listObjects();
  const cosByKey = new Map(cosObjects.map(item => [item.key, item]));
  const stats = { upload: 0, ok: 0, missing: 0, mismatch: 0 };
  for (const name of localNames) {
    const key = keyOf(name);
    const size = (await stat(new URL(name, images))).size;
    const remote = cosByKey.get(key);
    if (!remote) {
      stats.missing++;
      if (mode === 'upload') {
        const buffer = await readFile(new URL(name, images));
        await call('putObject', { Bucket: bucket, Region: region, Key: key, Body: buffer, ContentType: sniff(buffer) });
        console.log('上传', key, size);
        stats.upload++;
      }
      continue;
    }
    if (remote.size !== size) {
      stats.mismatch++;
      if (mode === 'upload') {
        const buffer = await readFile(new URL(name, images));
        await call('putObject', { Bucket: bucket, Region: region, Key: key, Body: buffer, ContentType: sniff(buffer) });
        console.log('重传（大小不一致）', key, '本地', size, 'COS', remote.size);
        stats.upload++;
      }
      continue;
    }
    stats.ok++;
  }
  let pulled = 0;
  if (mode === 'pull') {
    const localSet = new Set(localNames);
    for (const item of cosObjects) {
      const name = item.key.slice(prefix.length);
      if (/^[a-f0-9-]{36}$/.test(name) && !localSet.has(name)) {
        const data = await call('getObject', { Bucket: bucket, Region: region, Key: item.key });
        await writeFile(new URL(name, images), data.Body);
        console.log('下载', item.key, item.size);
        pulled++;
      }
    }
  }
  console.log(`本地文件 ${localNames.length} 个；COS 对象 ${cosObjects.length} 个；一致 ${stats.ok}；缺失 ${stats.missing}；大小不一致 ${stats.mismatch}${mode === 'upload' ? `；本次上传 ${stats.upload}` : ''}${mode === 'pull' ? `；本次下载 ${pulled}` : ''}`);
  if (mode === 'verify' && (stats.missing || stats.mismatch)) process.exitCode = 1;
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
