// Vite plugin: the Hany Studio back end, mounted on the dev server.
//   /api/index            everything in the project (indexer.ts)
//   /api/text?path=       a text file
//   /api/dir?path=        one folder
//   /fs/<path>            any project file, with HTTP ranges so videos seek (secrets and caches are blocked)
//   /live/component/<n>   a library component rendered on its own defaults, looping (GSAP timeline driven by a small player)
//   /live/project/<slug>/<composition>   a built composition of a video project, same player
//   /hf/runtime.js /hf/player.js          the HyperFrames runtime and <hyperframes-player> (node_modules/hyperframes)
//   /hf/p/<slug>/<path>                   a video project served for the player (runtime injected into index.html)
//   /api/clips /api/clips/state          the Clips page (clips.ts): moments picked in a long video, the user's decisions
//   /api/pixel, /api/pixel/job|start|stop|image  the Character page: convert a video, build the character (pixel.ts): all the site runs
//   /api/editor /api/state /api/watch     the Edit page (editor.ts). Otherwise the site never builds, renders or edits anything.
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";
import { BLOCKED, createIndexer } from "./indexer";
import { createEditor } from "./editor";
import { createClips } from "./clips";
import { createPixel } from "./pixel";

const MIME: Record<string, string> = {
  ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".m4a": "audio/mp4",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml",
  ".otf": "font/otf", ".ttf": "font/ttf", ".woff2": "font/woff2", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8", ".md": "text/plain; charset=utf-8", ".py": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".log": "text/plain; charset=utf-8",
};

const HF = (root: string, f: string) => path.join(root, "node_modules", "hyperframes", "dist", f);
const body = (req: IncomingMessage) => new Promise<any>((res, rej) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => { try { res(d ? JSON.parse(d) : {}); } catch (e) { rej(e); } }); });

export function studioOs(root: string): Plugin {
  const ix = createIndexer(root);
  const ed = createEditor(root);
  const cl = createClips(root);
  const px = createPixel(root);
  const safe = (p: string) => {
    const clean = decodeURIComponent(p).replace(/\\/g, "/").replace(/^\/+/, "");
    const abs = path.resolve(root, clean);
    if (!abs.startsWith(root)) return null;
    const parts = path.relative(root, abs).split(path.sep);
    if (parts.some((s) => BLOCKED.has(s) && s !== "os")) return null;
    if (parts[0] === "os") return null;
    return abs;
  };
  const send = (res: ServerResponse, code: number, body: string, type = "text/plain; charset=utf-8") => { res.statusCode = code; res.setHeader("Content-Type", type); res.setHeader("Cache-Control", "no-store"); res.end(body); };

  const MEDIA_CHUNK = 2 * 1024 * 1024;
  function serveFile(req: IncomingMessage, res: ServerResponse, abs: string) {
    let st: fs.Stats; try { st = fs.statSync(abs); } catch { return send(res, 404, "Not found"); }
    if (st.isDirectory()) return send(res, 400, "Is a folder");
    const type = MIME[path.extname(abs).toLowerCase()] || "application/octet-stream";
    res.setHeader("Content-Type", type); res.setHeader("Accept-Ranges", "bytes"); res.setHeader("Cache-Control", "no-cache");
    if (req.method === "HEAD") { res.setHeader("Content-Length", st.size); return res.end(); }   // size checks: no body
    const range = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
    if (range) {
      // An open-ended media range ("bytes=0-") is answered in MEDIA_CHUNK pieces: the response ends and frees its socket, and
      // the browser asks for the next piece when it needs it. Sent whole, every <video>/<audio> keeps its socket open once its
      // buffer is full, and a reel has more media than the browser's 6 sockets per host: the rest (often the first screen
      // recording) waited seconds before their first frame in the preview (the user, 2026-12-02).
      const media = /^(video|audio)\//.test(type);
      const start = range[1] ? +range[1] : 0;
      const end = range[2] ? Math.min(+range[2], st.size - 1) : media ? Math.min(st.size - 1, start + MEDIA_CHUNK - 1) : st.size - 1;
      res.statusCode = 206; res.setHeader("Content-Range", `bytes ${start}-${end}/${st.size}`); res.setHeader("Content-Length", end - start + 1);
      fs.createReadStream(abs, { start, end }).pipe(res);
    } else { res.setHeader("Content-Length", st.size); fs.createReadStream(abs).pipe(res); }
  }

  // ---------- live player ----------
  const inline = (s: string) => s.replace(/\/\*INLINE:([^*]+)\*\//g, (_m, f) => ix.read(f.trim()));
  function templateBody(html: string) {
    const m = html.match(/<template[^>]*>([\s\S]*)<\/template>/);
    return m ? m[1] : html.replace(/<!doctype[\s\S]*?<body[^>]*>|<\/body>[\s\S]*$/gi, "");
  }
  function playerPage(opts: { id: string; w: number; h: number; dur: number; base: string; body: string }) {
    const { id, w, h, dur, base, body } = opts;
    return `<!doctype html><html><head><meta charset="utf-8"><base href="${base}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,800&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@500&display=block">
<link rel="stylesheet" href="assets/tokens.css">
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:100%;height:100%;overflow:hidden;background:transparent}
#fit{position:absolute;left:0;top:0;transform-origin:0 0}#stage{position:relative;width:${w}px;height:${h}px;overflow:hidden;background:${w > h ? "#0a0d0c" : "var(--bg)"}}
#stage>[data-composition-id]{position:absolute;inset:0}</style>
<script src="assets/gsap.min.js"></script><script src="assets/motion.js"></script></head>
<body><div id="fit"><div id="stage">${body}</div></div>
<script>(function(){
  var ID=${JSON.stringify(id)},W=${w},H=${h},q=new URLSearchParams(location.search),fit=document.getElementById("fit");
  function size(){var s=Math.min(innerWidth/W,innerHeight/H);fit.style.transform="translate("+(innerWidth-W*s)/2+"px,"+(innerHeight-H*s)/2+"px) scale("+s+")";}
  addEventListener("resize",size);size();
  var tl=(window.__timelines||{})[ID]; if(!tl){var k=Object.keys(window.__timelines||{});tl=k.length?window.__timelines[k[k.length-1]]:null;}
  var D=Math.max(0.5,(tl&&tl.duration())||${dur}); if(D>600)D=${dur};
  var t=q.get("t")==="mid"?D*0.55:+(q.get("t")||0),playing=q.get("play")!=="0",last=0;
  function post(){parent.postMessage({hf:1,id:ID,t:t,d:D,playing:playing},"*");}
  function seek(x){t=Math.max(0,Math.min(D,x));if(tl)tl.seek(t,false);post();}
  function loop(now){if(playing){var dt=last?(now-last)/1000:0;t+=dt;if(t>D+0.8)t=0;if(tl)tl.seek(Math.min(t,D),false);post();}last=now;requestAnimationFrame(loop);}
  addEventListener("message",function(e){var m=e.data||{};if(!m.hfcmd)return;if(m.hfcmd==="play"){playing=true;}if(m.hfcmd==="pause"){playing=false;}if(m.hfcmd==="seek"){seek(+m.t);}if(m.hfcmd==="restart"){seek(0);playing=true;}post();});
  (document.fonts&&document.fonts.ready||Promise.resolve()).then(function(){seek(t);requestAnimationFrame(loop);});
})();</script></body></html>`;
  }
  function liveComponent(name: string) {
    const data = ix.index() as { components: { name: string; path: string; w: number; h: number; duration: number; family: string }[] };
    const c = data.components.find((x) => x.name === name);
    if (!c) return null;
    let s = ix.read(c.path);
    if (name === "pixel-character") {
      const look = ix.read("library/character/looks/hybrid.parts.json");
      if (look) s = s.replace(/const ART = \{[^;]*\};/, "const ART = " + look.trim() + ";");
      // the demo talks and shows every pose once (the real data comes from a voice: h.lipsync, h.autoActs)
      const poses = ["wave", "explain", "point", "one", "two", "three", "open", "think", "shrug", "together", "raise", "chest", "thumbs"];
      const acts = poses.map((pose, i) => ({ t: 1 + i * 2, pose, dur: 1.5 })), D = poses.length * 2 + 2, mouth: [number, string][] = [];
      for (let t = 0.4, i = 0; t < D - 1; t += 1 / 7.5, i++) mouth.push([+t.toFixed(2), i % 23 > 19 ? "X" : "DBCEACFB"[(i * 5 + (i >> 2)) % 8]]);
      mouth.push([D - 1, "X"]);
      s = s.replace("const MOUTH = [], ACTS = [], NODS = [];", `const MOUTH = ${JSON.stringify(mouth)}, ACTS = ${JSON.stringify(acts)}, NODS = [];`).replace("DURATION = 10;", `DURATION = ${D};`);
    }
    const base = c.family === "reel" ? "/fs/video-projects/apinex-reel/" : "/fs/video-projects/lf-gallery/";
    return playerPage({ id: name, w: c.w, h: c.h, dur: c.duration, base, body: inline(templateBody(s)) });
  }
  function liveComposition(slug: string, file: string) {
    const p = `video-projects/${slug}/compositions/${file}`;
    const s = ix.read(p);
    if (!s) return null;
    const id = file.replace(/\.html$/, "");
    const w = +(s.match(/data-width="(\d+)"/) || [])[1] || 1080, h = +(s.match(/data-height="(\d+)"/) || [])[1] || 1920;
    const dur = +(s.match(/data-duration="([\d.]+)"/) || [])[1] || 5;
    return playerPage({ id, w, h, dur, base: `/fs/video-projects/${slug}/`, body: inline(templateBody(s)) });
  }

  return {
    name: "studio-os",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || "/", "http://x");
        const p = url.pathname;
        try {
          // ---------- HyperFrames player + projects for it ----------
          if (p === "/hf/runtime.js") return serveFile(req, res, HF(root, "hyperframe-runtime.js"));
          if (p === "/hf/player.js") return serveFile(req, res, HF(root, "hyperframes-player.global.js"));
          if (p.startsWith("/hf/p/")) {
            const [slug, ...rest] = decodeURIComponent(p.slice(6)).split("/");
            const dir = ed.projDir(slug), file = path.resolve(dir, rest.join("/") || "index.html");
            if (!file.startsWith(dir)) return send(res, 403, "Blocked");
            if (file === path.join(dir, "index.html")) {
              const html = fs.readFileSync(file, "utf8").replace(/<head>/i, '<head>\n<script src="/hf/runtime.js"></script>');
              return send(res, 200, html, "text/html; charset=utf-8");
            }
            return serveFile(req, res, file);
          }
          // ---------- Clips page ----------
          if (p === "/api/clips") return send(res, 200, JSON.stringify(cl.clipsData(url.searchParams.get("slug") || "")), "application/json; charset=utf-8");
          if (p === "/api/clips/state" && req.method === "POST") { const b = await body(req); return send(res, 200, JSON.stringify({ ok: true, decisions: cl.saveState(b.slug, b.decisions || {}) }), "application/json"); }
          // ---------- Character page, Convert window ----------
          if (p === "/api/pixel") return send(res, 200, JSON.stringify(px.data()), "application/json; charset=utf-8");
          if (p === "/api/pixel/job") return send(res, 200, JSON.stringify(px.job()), "application/json; charset=utf-8");
          if (["/api/pixel/start", "/api/pixel/stop", "/api/pixel/image"].includes(p) && req.method === "POST") {
            // it starts a program or writes a file: only this site's own pages may ask (not another website open in the browser)
            const from = req.headers.origin; let same = false; try { same = !!from && new URL(from).host === req.headers.host; } catch { /* not a URL */ }
            const img = p.endsWith("image");
            if (!same || !String(req.headers["content-type"]).startsWith(img ? "image/png" : "application/json")) return send(res, 403, "Only from Hany Studio");
            try {
              if (img) {
                const parts: Buffer[] = []; let n = 0;
                for await (const c of req) { n += (c as Buffer).length; if (n > 40e6) return send(res, 413, "Too big: 40 MB at most"); parts.push(c as Buffer); }
                return send(res, 200, JSON.stringify(px.image(url.searchParams.get("file") || "", Buffer.concat(parts))), "application/json; charset=utf-8");
              }
              const b = await body(req);
              return send(res, 200, JSON.stringify(p.endsWith("start") ? px.start(b.kind === "build" ? "build" : "convert", String(b.slug || ""), !!b.own) : px.stop()), "application/json; charset=utf-8");
            } catch (e) { return send(res, 409, (e as Error).message); }
          }
          // ---------- Edit page ----------
          if (p === "/api/editor") return send(res, 200, JSON.stringify(ed.editorData(url.searchParams.get("slug") || "")), "application/json; charset=utf-8");
          if (p === "/api/state" && req.method === "POST") { const b = await body(req); ed.saveState(b.slug, b.state || {}); return send(res, 200, '{"ok":true}', "application/json"); }
          if (p === "/api/watch") {
            res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
            res.write("retry: 2000\n\n");
            const stop = ed.watch(url.searchParams.get("slug") || "", (what) => res.write(`data: ${JSON.stringify({ what, at: Date.now() })}\n\n`));
            const ping = setInterval(() => res.write(": ping\n\n"), 20000);
            req.on("close", () => { stop(); clearInterval(ping); });
            return;
          }
          if (p === "/api/index") return send(res, 200, JSON.stringify(ix.index(url.searchParams.has("fresh"))), "application/json; charset=utf-8");
          if (p === "/api/text") { const abs = safe(url.searchParams.get("path") || ""); if (!abs || !fs.existsSync(abs)) return send(res, 404, "Not found"); return send(res, 200, fs.readFileSync(abs, "utf8")); }
          if (p === "/api/dir") { const d = url.searchParams.get("path") || ""; if (!safe(d || ".")) return send(res, 403, "Blocked"); return send(res, 200, JSON.stringify(ix.dir(d)), "application/json; charset=utf-8"); }
          if (p.startsWith("/fs/")) { const abs = safe(p.slice(4)); if (!abs) return send(res, 403, "Blocked"); return serveFile(req, res, abs); }
          if (p.startsWith("/live/component/")) { const html = liveComponent(decodeURIComponent(p.slice(16))); return html ? send(res, 200, html, "text/html; charset=utf-8") : send(res, 404, "No such component"); }
          if (p.startsWith("/live/project/")) { const [slug, file] = decodeURIComponent(p.slice(14)).split("/"); const html = liveComposition(slug, file); return html ? send(res, 200, html, "text/html; charset=utf-8") : send(res, 404, "No such composition"); }
        } catch (e) { return send(res, 500, String((e as Error).stack || e)); }
        next();
      });
    },
  };
}
