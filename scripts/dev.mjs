import { createServer } from 'node:http';
import { mkdir, readFile, writeFile, open, rm, readdir, stat } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { createHandler } from '../server/index.js';
import { createAuth } from './auth.mjs';

const root = new URL('../', import.meta.url);
const directory = process.env.WILDLIFE_DATA_DIR ? new URL('file://' + process.env.WILDLIFE_DATA_DIR.replace(/\/$/, '') + '/') : new URL('.local/', root);
const media = new URL('images/', directory);
await mkdir(media, { recursive: true });

// ===== 媒体存储适配 =====
// WILDLIFE_STORAGE=cos 时使用腾讯云 COS（S3 协议），否则使用本地磁盘 images/ 目录。
// COS 对象键 = WILDLIFE_COS_PREFIX（默认 media/）+ 原文件名（UUID）。
// 所有媒体（照片、视频、音频、头像、封面、转码产物）都走同一接口。
const storage = process.env.WILDLIFE_STORAGE || 'local';
const cosConfig = {
  bucket: process.env.WILDLIFE_COS_BUCKET || '',
  region: process.env.WILDLIFE_COS_REGION || '',
  prefix: process.env.WILDLIFE_COS_PREFIX || 'media/',
};
let cosInstance = null;
async function getCos() {
  if (!cosInstance) {
    // 延迟加载：仅在启用 COS 时才需要安装 cos-nodejs-sdk-v5。
    const { default: COS } = await import('cos-nodejs-sdk-v5');
    cosInstance = new COS({
      SecretId: process.env.WILDLIFE_COS_SECRET_ID || '',
      SecretKey: process.env.WILDLIFE_COS_SECRET_KEY || '',
      Protocol: process.env.WILDLIFE_COS_PROTOCOL || 'https:',
      ...(process.env.WILDLIFE_COS_DOMAIN ? { Domain: process.env.WILDLIFE_COS_DOMAIN } : {}),
    });
  }
  return cosInstance;
}
const cosCall = (cos, method, params) => new Promise((resolve, reject) => {
  cos[method](params, (error, data) => error ? reject(error) : resolve(data));
});
const cosKeyOf = id => cosConfig.prefix + id;
const cosParams = id => ({ Bucket: cosConfig.bucket, Region: cosConfig.region, Key: cosKeyOf(id) });
// COS SDK 只接受 Buffer|Stream|String 作为 Body。
const asCosBody = content => (content instanceof ArrayBuffer || ArrayBuffer.isView(content))
  ? Buffer.from(content)
  : content;
const db = new DatabaseSync(fileURLToPath(new URL('wildlife.sqlite', directory)));
db.exec('PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
const migrations = (await readdir(new URL('migrations/', root))).filter(name => name.endsWith('.sql')).sort();
const sql = await Promise.all(migrations.map(name => readFile(new URL('migrations/' + name, root), 'utf8')));
db.exec('BEGIN IMMEDIATE');
try {
  const version = db.prepare('PRAGMA user_version').get().user_version;
  for (const migration of sql.slice(version)) db.exec(migration);
  db.exec('PRAGMA user_version = ' + sql.length + '; COMMIT;');
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
}
class Statement {
  constructor(query, values = []) {
    this.query = query;
    this.values = values;
  }
  bind(...values) {
    return new Statement(this.query, values);
  }
  first() {
    return db.prepare(this.query).get(...this.values) || null;
  }
  all() {
    return { results: db.prepare(this.query).all(...this.values) };
  }
  run() {
    return { meta: { changes: db.prepare(this.query).run(...this.values).changes } };
  }
  execute() {
    return /^SELECT /i.test(this.query) ? this.all() : this.run();
  }
}
const env = {
  EVENT_ADMIN_USERNAMES: process.env.EVENT_ADMIN_USERNAMES,
  WILDLIFE_DEMO_DATA: process.env.WILDLIFE_DEMO_DATA,
  // 自托管默认开启视频转码（需要服务器装有 ffmpeg，否则自动跳过）；设为 0 可关闭。
  WILDLIFE_FFMPEG: process.env.WILDLIFE_FFMPEG ?? '1',
  WILDLIFE_FUNDRAISERS: process.env.WILDLIFE_FUNDRAISERS,
  CAT_FUNDRAISERS_JSON: process.env.CAT_FUNDRAISERS_JSON,
  DB: {
    prepare: query => new Statement(query),
    batch(statements) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map(statement => statement.execute());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  },
  BUCKET: {
    async put(id, content, options = {}) {
      if (storage !== 'cos') {
        await writeFile(new URL(id, media), content instanceof ArrayBuffer ? new Uint8Array(content) : content);
        return;
      }
      await cosCall(await getCos(), 'putObject', {
        ...cosParams(id),
        Body: asCosBody(content),
        ContentType: options.httpMetadata?.contentType || 'application/octet-stream',
      });
    },
    async delete(id) {
      if (storage !== 'cos') {
        await rm(new URL(id, media), { force: true });
        return;
      }
      try {
        await cosCall(await getCos(), 'deleteObject', cosParams(id));
      } catch (error) {
        if (error?.statusCode !== 404) throw error;
      }
    },
    async head(id) {
      if (storage !== 'cos') {
        try {
          return {size:(await stat(new URL(id, media))).size};
        } catch (error) {
          if (error.code === 'ENOENT') return null;
          throw error;
        }
      }
      try {
        const data = await cosCall(await getCos(), 'headObject', cosParams(id));
        const size = Number(data.headers?.['content-length']);
        return Number.isFinite(size) ? { size } : null;
      } catch (error) {
        if (error?.statusCode === 404) return null;
        throw error;
      }
    },
    async get(id, options = {}) {
      if (storage !== 'cos') {
        try {
          const handle = await open(new URL(id, media));
          const range = options.range;
          // createReadStream 会在结束时自动关闭文件句柄（readableWebStream 不会显式关闭）。
          return { body: Readable.toWeb(handle.createReadStream(
            range ? { start: range.offset, end: range.offset + range.length - 1 } : undefined,
          )) };
        } catch (error) {
          if (error.code === 'ENOENT') return null;
          throw error;
        }
      }
      try {
        const params = cosParams(id);
        // 视频/音频拖动进度条依赖 Range：把范围请求透传给 COS。
        if (options.range) params.Range = `bytes=${options.range.offset}-${options.range.offset + options.range.length - 1}`;
        const data = await cosCall(await getCos(), 'getObject', params);
        const raw = data.Body;
        // Body 可能是 Buffer 或 Node 流，统一转成 Web ReadableStream。
        return { body: Readable.toWeb(raw instanceof Uint8Array ? Readable.from(raw) : raw) };
      } catch (error) {
        if (error?.statusCode === 404) return null;
        throw error;
      }
    },
  },
};
const auth = createAuth(env.DB, {
  adoptLegacyUser: process.env.WILDLIFE_ADOPT_LEGACY_USER,
  bucket: env.BUCKET,
  adminUsernames: process.env.EVENT_ADMIN_USERNAMES,
});
const worker = createHandler(filename => readFile(new URL('public/' + filename, root)));
function cliOption(name) {
  const index = process.argv.indexOf('--' + name);
  return index === -1 ? undefined : process.argv[index + 1];
}
const port = Number(cliOption('port') || process.env.PORT || 4173);
const host = cliOption('host') || process.env.WILDLIFE_HOST || '127.0.0.1';
const server = createServer(async (incoming, outgoing) => {
  try {
    const scheme = incoming.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
    const origin = scheme + '://' + (incoming.headers.host || 'localhost:' + port);
    const url = new URL(incoming.url, origin);
    const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD';
    if (url.pathname.startsWith('/api/auth/')) {
      const request = new Request(url, {
        method: incoming.method,
        headers: new Headers(incoming.headers),
        ...(hasBody ? { body: Readable.toWeb(incoming), duplex: 'half' } : {}),
      });
      const result = await auth.handle(request, scheme === 'https');
      outgoing.writeHead(result.status, Object.fromEntries(result.headers));
      if (result.body) Readable.fromWeb(result.body).pipe(outgoing);
      else outgoing.end();
      return;
    }
    const headers = new Headers(incoming.headers);
    headers.delete('oai-authenticated-user-id');
    headers.delete('oai-authenticated-user-email');
    headers.delete('oai-authenticated-user-name');
    headers.delete('oai-authenticated-user-role');
    const viewer = await auth.resolveSession(incoming.headers.cookie || '');
    if (viewer) {
      headers.set('oai-authenticated-user-id', viewer.id);
      headers.set('oai-authenticated-user-name', viewer.username);
      headers.set('oai-authenticated-user-role', viewer.role || 'user');
    }
    const request = new Request(url, {
      method: incoming.method,
      headers,
      ...(hasBody ? { body: Readable.toWeb(incoming), duplex: 'half' } : {}),
    });
    const result = await worker.fetch(request, env);
    outgoing.writeHead(result.status, Object.fromEntries(result.headers));
    if (result.body) Readable.fromWeb(result.body).pipe(outgoing);
    else outgoing.end();
  } catch (error) {
    console.error(error);
    if (!outgoing.headersSent) outgoing.writeHead(500);
    outgoing.end('Server error');
  }
});
server.listen(port, host, () => console.log('Local http://' + host + ':' + server.address().port));
