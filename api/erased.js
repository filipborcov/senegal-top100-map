"use strict";

var OWNER = "filipborcov";
var REPO = "senegal-top100-map";
var FILE_PATH = "data/erased.json";
var BRANCH = "main";
var ID_RE = /^p\d{3}$/;
var placeIdsCache = { ids: null, at: 0 };

function token() {
  return process.env.GITHUB_ERASED_TOKEN || process.env.GITHUB_TOKEN || "";
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function github(urlPath, opts) {
  opts = opts || {};
  return fetch("https://api.github.com" + urlPath, {
    method: opts.method || "GET",
    headers: Object.assign({
      Authorization: "Bearer " + token(),
      Accept: "application/vnd.github+json",
      "User-Agent": "senegal-top100-map",
      "X-GitHub-Api-Version": "2022-11-28"
    }, opts.body ? { "Content-Type": "application/json" } : {}),
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
}

function uniqueValidIds(ids, placeIds) {
  var out = [];
  var seen = Object.create(null);
  (Array.isArray(ids) ? ids : []).forEach(function (id) {
    if (typeof id !== "string" || !ID_RE.test(id) || !placeIds.has(id) || seen[id]) return;
    seen[id] = true;
    out.push(id);
  });
  out.sort();
  return out;
}

function unionIds(a, b, placeIds) {
  return uniqueValidIds([].concat(a || [], b || []), placeIds);
}

async function loadPlaceIds() {
  if (placeIdsCache.ids && Date.now() - placeIdsCache.at < 5 * 60 * 1000) return placeIdsCache.ids;
  var fs = require("fs");
  var path = require("path");
  var candidates = [
    path.join(process.cwd(), "data/places.js"),
    path.join(__dirname, "..", "data", "places.js")
  ];
  var src = null;
  for (var i = 0; i < candidates.length; i++) {
    try { src = fs.readFileSync(candidates[i], "utf8"); break; } catch (e) {}
  }
  if (!src) {
    var r = await github("/repos/" + OWNER + "/" + REPO + "/contents/data/places.js?ref=" + BRANCH);
    if (!r.ok) throw new Error("places");
    var meta = await r.json();
    src = Buffer.from(meta.content.replace(/\n/g, ""), "base64").toString("utf8");
  }
  var ids = new Set();
  var re = /"id":\s*"(p\d+)"/g, m;
  while ((m = re.exec(src))) ids.add(m[1]);
  if (!ids.size) throw new Error("places-empty");
  placeIdsCache = { ids: ids, at: Date.now() };
  return ids;
}

async function readErasedFile() {
  var r = await github("/repos/" + OWNER + "/" + REPO + "/contents/" + FILE_PATH + "?ref=" + BRANCH);
  if (r.status === 404) return { sha: null, erased: [] };
  if (!r.ok) {
    var err = new Error("github-get");
    err.status = r.status;
    throw err;
  }
  var meta = await r.json();
  var parsed = { erased: [] };
  try {
    parsed = JSON.parse(Buffer.from(String(meta.content || "").replace(/\n/g, ""), "base64").toString("utf8")) || { erased: [] };
  } catch (e) {}
  var erased = Array.isArray(parsed.erased) ? parsed.erased : [];
  return { sha: meta.sha, erased: erased };
}

async function writeErasedFile(erased, sha, message, attempt) {
  attempt = attempt || 1;
  var body = {
    message: message,
    content: Buffer.from(JSON.stringify({ erased: erased }, null, 2) + "\n", "utf8").toString("base64"),
    branch: BRANCH
  };
  if (sha) body.sha = sha;
  var r = await github("/repos/" + OWNER + "/" + REPO + "/contents/" + FILE_PATH, { method: "PUT", body: body });
  if (r.status === 409 && attempt < 4) {
    var fresh = await readErasedFile();
    // Re-apply as union for merge is handled by caller; for conflict, re-read and let caller retry.
    var err = new Error("conflict");
    err.code = 409;
    err.fresh = fresh;
    throw err;
  }
  if (!r.ok) {
    var err2 = new Error("github-put");
    err2.status = r.status;
    throw err2;
  }
  return r.json();
}

function parseBody(req) {
  return new Promise(function (resolve, reject) {
    var chunks = [];
    req.on("data", function (c) { chunks.push(c); if (chunks.reduce(function (n, x) { return n + x.length; }, 0) > 20000) { reject(new Error("too-large")); req.destroy(); } });
    req.on("end", function () {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); }
      catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.end();
    return;
  }
  if (!token()) return send(res, 500, { error: "Сервер не настроен для сохранения стёртых мест." });

  try {
    var placeIds = await loadPlaceIds();

    if (req.method === "GET") {
      var file = await readErasedFile();
      return send(res, 200, { erased: uniqueValidIds(file.erased, placeIds) });
    }

    if (req.method !== "POST") return send(res, 405, { error: "Метод не поддерживается." });

    var body = await parseBody(req);
    var action = body && body.action;
    if (action !== "erase" && action !== "restore" && action !== "restoreAll" && action !== "merge") {
      return send(res, 400, { error: "Некорректное действие." });
    }

    var attempt = 0;
    var last;
    while (attempt < 4) {
      attempt++;
      var current = await readErasedFile();
      var currentIds = uniqueValidIds(current.erased, placeIds);
      var next = currentIds.slice();
      var message = "Обновить список стёртых мест [skip ci]";

      if (action === "erase") {
        if (typeof body.id !== "string" || !ID_RE.test(body.id) || !placeIds.has(body.id)) {
          return send(res, 400, { error: "Неизвестный идентификатор места." });
        }
        next = unionIds(currentIds, [body.id], placeIds);
        message = "Стереть " + body.id + " [skip ci]";
      } else if (action === "restore") {
        if (typeof body.id !== "string" || !ID_RE.test(body.id) || !placeIds.has(body.id)) {
          return send(res, 400, { error: "Неизвестный идентификатор места." });
        }
        next = currentIds.filter(function (id) { return id !== body.id; });
        message = "Вернуть " + body.id + " [skip ci]";
      } else if (action === "restoreAll") {
        next = [];
        message = "Вернуть все стёртые места [skip ci]";
      } else if (action === "merge") {
        // Union-only: never drop IDs already in the repo list.
        next = unionIds(currentIds, body.ids, placeIds);
        message = "Объединить стёртые места с устройства [skip ci]";
      }

      if (next.length === currentIds.length && next.every(function (id, i) { return id === currentIds[i]; })) {
        return send(res, 200, { erased: next, unchanged: true });
      }

      try {
        await writeErasedFile(next, current.sha, message, attempt);
        last = next;
        break;
      } catch (e) {
        if (e && e.code === 409) continue;
        throw e;
      }
    }
    if (!last) return send(res, 409, { error: "Конфликт сохранения, попробуйте ещё раз." });
    return send(res, 200, { erased: last });
  } catch (e) {
    var status = (e && (e.status === 401 || e.status === 403)) ? 502 : 500;
    return send(res, status, { error: "Не удалось сохранить список стёртых мест." });
  }
};
