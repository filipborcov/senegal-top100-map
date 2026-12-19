(function () {
  "use strict";
  var SENEGAL_PLACES = window.PLACES || [];
  var SENEGAL_PHOTOS = window.PHOTOS || {};
  var PLACES = SENEGAL_PLACES;
  var PHOTOS = SENEGAL_PHOTOS;

  /* ---------- countries ---------- */
  // bounds: [[south, west], [north, east]]; для Йемена восточная граница включает остров Сокотра.
  var COUNTRIES = [
    { slug: "senegal", label: "Сенегал", gen: "Сенегала", loc: "Сенегале", bounds: [[12.2, -17.7], [16.8, -11.3]], title: "Топ-100 мест Сенегала", file: "senegal-places", prefix: "p" },
    { slug: "togo", label: "Того", gen: "Того", loc: "Того", bounds: [[6.0, -0.15], [11.15, 1.81]], title: "Топ-50 мест Того", file: "togo-top50", prefix: "tg" },
    { slug: "benin", label: "Бенин", gen: "Бенина", loc: "Бенине", bounds: [[6.2, 0.77], [12.42, 3.85]], title: "Топ-50 мест Бенина", file: "benin-top50", prefix: "bj" },
    { slug: "yemen", label: "Йемен (Сокотра)", gen: "Йемена (Сокотра)", loc: "Йемене", bounds: [[11.95, 42.5], [19.0, 54.6]], title: "Топ-50 мест Йемена (Сокотра)", file: "yemen-socotra-top50", prefix: "ye" },
    { slug: "eritrea", label: "Эритрея", gen: "Эритреи", loc: "Эритрее", bounds: [[12.35, 36.43], [18.0, 43.15]], title: "Топ-50 мест Эритреи", file: "eritrea-top50", prefix: "er" }
  ];
  var COUNTRY_BY_SLUG = {};
  COUNTRIES.forEach(function (c) { COUNTRY_BY_SLUG[c.slug] = c; });
  function countryFromUrl() {
    var v = "";
    try { v = (new URLSearchParams(window.location.search).get("country") || "").trim().toLowerCase(); } catch (e) {}
    return COUNTRY_BY_SLUG[v] ? v : "senegal";
  }
  var countrySlug = countryFromUrl();
  function country() { return COUNTRY_BY_SLUG[countrySlug]; }
  function isSenegal() { return countrySlug === "senegal"; }

  var LS_KEY = "senegal-top100-struck-v1";
  var LS_HIDE = "senegal-top100-hide-struck-v1";
  var LS_SHOW_MAP = "senegal-top100-show-struck-map-v1";
  var LS_MIGRATED = "senegal-top100-erased-migrated-v1";
  var LS_AVG = "senegal-top100-avg-range-v1";
  function lsKey(base) { return isSenegal() ? base : base + ":" + countrySlug; }

  var CATS = [
    { name: "Города", color: "#2f6fed", icon: "M4 21V9h7v12 M11 21V4h9v17 M3 21h18 M14 8h3 M14 12h3 M14 16h3 M6 12h2 M6 16h2" },
    { name: "Исторические места и ЮНЕСКО", color: "#d99a00", icon: "M12 3L21 9H3z M5 11v8 M9.5 11v8 M14.5 11v8 M19 11v8 M3 21h18" },
    { name: "Пляжи и побережье", color: "#14b0d4", icon: "M12 4v2 M5.6 6.6l1.4 1.4 M18.4 6.6L17 8 M7.5 12a4.5 4.5 0 019 0 M2 16q2.5-3 5 0t5 0 5 0 5 0 M2 20q2.5-3 5 0t5 0 5 0 5 0" },
    { name: "Национальные парки и природа", color: "#2e9e5b", icon: "M12 3L18 12H15L19 18H5L9 12H6z M12 18v3" },
    { name: "Деревни и культура", color: "#d9622b", icon: "M3 12L12 4l9 8 M5 10.5V20h14v-9.5 M10 20v-5h4v5" },
    { name: "Рынки", color: "#8e44ad", icon: "M3 9l2-5h14l2 5z M5 9v11h14V9 M9 20v-6h6v6" },
    { name: "Рестораны", color: "#d6336c", icon: "M6 3v7a2 2 0 004 0V3 M8 3v18 M17 3c-2 2-3 5-3 8h3 M17 3v18" }
  ];
  var CAT = {};
  CATS.forEach(function (c) { CAT[c.name] = c; });

  var SIZES = [
    { label: "9–10", r: 27 },
    { label: "8–8,9", r: 18 },
    { label: "7–7,9", r: 9 },
    { label: "ниже 7", r: 5.5 }
  ];

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt1(n) { return (Math.round(n * 10) / 10).toFixed(1).replace(".", ","); }
  function fmtScore(n) {
    var x = Math.round(n * 10) / 10;
    if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
    return x.toFixed(1).replace(".", ",");
  }
  function avgOf(p) {
    var v = [p.own];
    if (p.ta != null) v.push(p.ta * 2);
    if (p.google != null) v.push(p.google * 2);
    if (p.localGuide != null) v.push(p.localGuide); // Local Guide уже по шкале 1–10
    var s = 0; v.forEach(function (x) { s += x; });
    return Math.round((s / v.length) * 10) / 10;
  }
  function radiusOf(avg) { return avg >= 9 ? 27 : avg >= 8 ? 18 : avg >= 7 ? 9 : 5.5; }
  function gpsText(p) { return p.lat.toFixed(5) + ", " + p.lon.toFixed(5); }
  function iconSvg(cat, color) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + cat.icon + '"/></svg>';
  }

  SENEGAL_PLACES.forEach(function (p, i) { p.avg = avgOf(p); p.order = i; p.cat = CAT[p.category] || CATS[0]; });
  var BY_ID = {};
  // Данные остальных стран грузятся по требованию (fetch data/<slug>-places.json и -photos.json) и кэшируются в памяти.
  var COUNTRY_DATA = {};
  var COUNTRY_LOAD = {};
  var countryLoadError = {};
  function countryLoaded(slug) { return slug === "senegal" || !!COUNTRY_DATA[slug]; }
  function setCountryPlaces() {
    var d = isSenegal() ? null : COUNTRY_DATA[countrySlug];
    PLACES = isSenegal() ? SENEGAL_PLACES : (d ? d.places : []);
    PHOTOS = isSenegal() ? SENEGAL_PHOTOS : (d ? d.photos : {});
    BY_ID = {};
    PLACES.forEach(function (p) { BY_ID[p.id] = p; });
  }
  function fetchJson(url) {
    return fetch(url, { headers: { Accept: "application/json" } }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }
  function loadCountryData(slug) {
    if (countryLoaded(slug)) return Promise.resolve(COUNTRY_DATA[slug]);
    if (!COUNTRY_LOAD[slug]) {
      countryLoadError[slug] = false;
      COUNTRY_LOAD[slug] = Promise.all([
        fetchJson("data/" + slug + "-places.json"),
        fetchJson("data/" + slug + "-photos.json").catch(function () { return {}; })
      ]).then(function (res) {
        var places = Array.isArray(res[0]) ? res[0] : [];
        var photos = res[1] && typeof res[1] === "object" ? res[1] : {};
        places = places.filter(function (p) { return p && typeof p.id === "string" && typeof p.lat === "number" && typeof p.lon === "number"; });
        places.forEach(function (p, i) { p.avg = avgOf(p); p.order = i; p.cat = CAT[p.category] || CATS[0]; });
        COUNTRY_DATA[slug] = { places: places, photos: photos };
        return COUNTRY_DATA[slug];
      }, function (err) {
        delete COUNTRY_LOAD[slug];
        countryLoadError[slug] = true;
        throw err;
      });
    }
    return COUNTRY_LOAD[slug];
  }
  setCountryPlaces();

  /* ---------- state ---------- */
  var struck = {};
  var hideStruck = false;
  var showStruckOnMap = false;
  var SCORE_TENTHS_MIN = 50, SCORE_TENTHS_MAX = 100;
  var scoreMinT = SCORE_TENTHS_MIN, scoreMaxT = SCORE_TENTHS_MAX;
  function loadState() {
    struck = {}; hideStruck = false; showStruckOnMap = false;
    scoreMinT = SCORE_TENTHS_MIN; scoreMaxT = SCORE_TENTHS_MAX;
    try { (JSON.parse(localStorage.getItem(lsKey(LS_KEY)) || "[]") || []).forEach(function (id) { if (BY_ID[id]) struck[id] = true; }); } catch (e) {}
    try { hideStruck = localStorage.getItem(lsKey(LS_HIDE)) === "1"; } catch (e) {}
    try { showStruckOnMap = localStorage.getItem(lsKey(LS_SHOW_MAP)) === "1"; } catch (e) {}
    try {
      var savedAvg = JSON.parse(localStorage.getItem(lsKey(LS_AVG)) || "null");
      if (savedAvg && typeof savedAvg.min === "number" && typeof savedAvg.max === "number") {
        var a = Math.round(savedAvg.min), b = Math.round(savedAvg.max);
        if (a > b) { var tmp = a; a = b; b = tmp; }
        if (a >= SCORE_TENTHS_MIN && b <= SCORE_TENTHS_MAX) { scoreMinT = a; scoreMaxT = b; }
      }
    } catch (e) {}
  }
  loadState();
  function saveState() {
    try {
      localStorage.setItem(lsKey(LS_KEY), JSON.stringify(Object.keys(struck)));
      localStorage.setItem(lsKey(LS_HIDE), hideStruck ? "1" : "0");
      localStorage.setItem(lsKey(LS_SHOW_MAP), showStruckOnMap ? "1" : "0");
      localStorage.setItem(lsKey(LS_AVG), JSON.stringify({ min: scoreMinT, max: scoreMaxT }));
    } catch (e) {}
  }
  function struckIds() { return Object.keys(struck); }
  function applyErasedIds(ids, opts) {
    opts = opts || {};
    if (opts.slug && opts.slug !== countrySlug) return;
    var next = {};
    (ids || []).forEach(function (id) { if (BY_ID[id]) next[id] = true; });
    struck = next;
    if (!opts.skipSave) saveState();
    refreshAll();
  }
  var remoteErasedReady = false;
  var remoteErasedSlug = null;
  function remoteReady() { return remoteErasedReady && remoteErasedSlug === countrySlug; }
  var erasedSyncTimer = null;
  var erasedSyncAttempts = 0;
  var erasedSyncing = false;
  function fetchErased() {
    return fetch("/api/erased", { headers: { Accept: "application/json" } }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    }).then(function (data) {
      return Array.isArray(data.erased) ? data.erased : [];
    });
  }
  function postErased(body) {
    return fetch("/api/erased", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().then(function (data) {
        if (!r.ok) throw new Error((data && data.error) || ("http " + r.status));
        return Array.isArray(data.erased) ? data.erased : [];
      }, function () { throw new Error("http " + r.status); });
    });
  }
  function postErasedRetry(body, left) {
    left = left == null ? 3 : left;
    return postErased(body).catch(function (err) {
      if (left <= 1) throw err;
      return new Promise(function (resolve, reject) {
        setTimeout(function () {
          postErasedRetry(body, left - 1).then(resolve, reject);
        }, 800);
      });
    });
  }
  function markErasedMigrated() {
    try { localStorage.setItem(LS_MIGRATED, "1"); } catch (e) {}
  }
  function scheduleErasedSync(delay) {
    if (erasedSyncTimer) return;
    erasedSyncTimer = setTimeout(function () {
      erasedSyncTimer = null;
      syncErasedFromServer();
    }, delay || 3000);
  }
  function syncErasedFromServer() {
    var slug = countrySlug;
    if (!countryLoaded(slug)) return Promise.resolve();
    if (erasedSyncing) return Promise.resolve();
    erasedSyncing = true;
    return fetchErased().then(function (remote) {
      if (slug !== countrySlug) return remote;
      var local = struckIds();
      var missing = local.filter(function (id) { return remote.indexOf(id) < 0; });
      // Не ставим флаг и remoteErasedReady до успешного merge, иначе локальные id могут не уйти на сервер.
      if (missing.length) {
        return postErasedRetry({ action: "merge", ids: missing }, 3).then(function (union) {
          if (slug !== countrySlug) return union;
          remoteErasedReady = true;
          remoteErasedSlug = slug;
          erasedSyncAttempts = 0;
          markErasedMigrated();
          applyErasedIds(union, { slug: slug });
          return union;
        });
      }
      if (slug !== countrySlug) return remote;
      remoteErasedReady = true;
      remoteErasedSlug = slug;
      erasedSyncAttempts = 0;
      markErasedMigrated();
      applyErasedIds(remote, { slug: slug });
      return remote;
    }).catch(function () {
      if (slug !== countrySlug) return;
      remoteErasedReady = false;
      erasedSyncAttempts += 1;
      if (erasedSyncAttempts === 1) {
        toast("Не удалось загрузить общий список стёртых. Показываю сохранённые на этом устройстве, повторю синхронизацию.", 4000);
      }
      if (erasedSyncAttempts < 8) scheduleErasedSync(Math.min(30000, 2000 * erasedSyncAttempts));
    }).then(function (result) {
      erasedSyncing = false;
      if (slug !== countrySlug && countryLoaded(countrySlug) && !remoteReady()) scheduleErasedSync(50);
      return result;
    }, function (err) {
      erasedSyncing = false;
      if (slug !== countrySlug && countryLoaded(countrySlug) && !remoteReady()) scheduleErasedSync(50);
      throw err;
    });
  }
  var selectedId = null;

  /* ---------- filters ---------- */
  var fCat = $("fCat"), fReg = $("fReg"), fSort = $("fSort"), qEl = $("q");
  var avgMinEl = $("avgMin"), avgMaxEl = $("avgMax"), scoreFill = $("scoreFill");
  var scoreLabel = $("scoreLabel"), shownCountEl = $("shownCount"), btnScoreReset = $("btnScoreReset");
  function fillFilterOptions() {
    fCat.innerHTML = '<option value="">Все категории</option>' + CATS.map(function (c) {
      var n = PLACES.filter(function (p) { return p.category === c.name; }).length;
      return '<option value="' + esc(c.name) + '">' + esc(c.name) + " (" + n + ")</option>";
    }).join("");
    var regions = [];
    PLACES.forEach(function (p) { if (regions.indexOf(p.region) < 0) regions.push(p.region); });
    fReg.innerHTML = '<option value="">Все регионы</option>' + regions.map(function (r) {
      var n = PLACES.filter(function (p) { return p.region === r; }).length;
      return '<option value="' + esc(r) + '">' + esc(r) + " (" + n + ")</option>";
    }).join("");
  }
  fillFilterOptions();

  function scoreIsDefault() { return scoreMinT === SCORE_TENTHS_MIN && scoreMaxT === SCORE_TENTHS_MAX; }
  function updateScoreUi() {
    if (avgMinEl) avgMinEl.value = String(scoreMinT);
    if (avgMaxEl) avgMaxEl.value = String(scoreMaxT);
    var span = SCORE_TENTHS_MAX - SCORE_TENTHS_MIN;
    if (scoreFill) {
      scoreFill.style.left = ((scoreMinT - SCORE_TENTHS_MIN) / span * 100) + "%";
      scoreFill.style.right = ((SCORE_TENTHS_MAX - scoreMaxT) / span * 100) + "%";
    }
    if (scoreLabel) scoreLabel.textContent = "Баллы: " + fmtScore(scoreMinT / 10) + " – " + fmtScore(scoreMaxT / 10);
    if (btnScoreReset) btnScoreReset.disabled = scoreIsDefault();
  }
  function setScoreRange(minT, maxT, opts) {
    opts = opts || {};
    minT = Math.round(minT); maxT = Math.round(maxT);
    if (minT > maxT) { var t = minT; minT = maxT; maxT = t; }
    if (minT < SCORE_TENTHS_MIN) minT = SCORE_TENTHS_MIN;
    if (maxT > SCORE_TENTHS_MAX) maxT = SCORE_TENTHS_MAX;
    scoreMinT = minT; scoreMaxT = maxT;
    updateScoreUi();
    if (!opts.skipSave) saveState();
    if (!opts.skipRefresh) refreshAll();
  }
  function onScoreInput(e) {
    var minT = +avgMinEl.value, maxT = +avgMaxEl.value;
    if (e.target === avgMinEl && minT > maxT) { minT = maxT; avgMinEl.value = String(minT); }
    if (e.target === avgMaxEl && maxT < minT) { maxT = minT; avgMaxEl.value = String(maxT); }
    if (avgMinEl && avgMaxEl) {
      avgMinEl.style.zIndex = e.target === avgMinEl ? "5" : "4";
      avgMaxEl.style.zIndex = e.target === avgMaxEl ? "5" : "4";
    }
    scoreMinT = minT; scoreMaxT = maxT;
    updateScoreUi();
    saveState();
    refreshAll();
  }
  if (avgMinEl && avgMaxEl) {
    avgMinEl.value = String(scoreMinT);
    avgMaxEl.value = String(scoreMaxT);
    ["input", "change"].forEach(function (ev) {
      avgMinEl.addEventListener(ev, onScoreInput);
      avgMaxEl.addEventListener(ev, onScoreInput);
    });
  }
  if (btnScoreReset) {
    btnScoreReset.addEventListener("click", function () {
      setScoreRange(SCORE_TENTHS_MIN, SCORE_TENTHS_MAX);
    });
  }
  updateScoreUi();

  // Фильтр Local Guide: "all" | "only" | "without" (действует только в странах с оценкой Local Guide).
  var lgMode = "all";
  function passesLg(p) {
    if (lgMode === "all" || !hasLocalGuide()) return true;
    if (lgMode === "only") return p.localGuide != null;
    return p.localGuide == null;
  }
  function passes(p) {
    if (!passesLg(p)) return false;
    if (fCat.value && p.category !== fCat.value) return false;
    if (fReg.value && p.region !== fReg.value) return false;
    var q = qEl.value.trim().toLowerCase();
    if (q && (p.name + " " + p.desc + " " + p.region).toLowerCase().indexOf(q) < 0) return false;
    var a = Math.round(p.avg * 10);
    if (a < scoreMinT || a > scoreMaxT) return false;
    return true;
  }
  function visiblePlaces() {
    var arr = PLACES.filter(function (p) { return passes(p) && !(hideStruck && struck[p.id]); });
    var s = fSort.value;
    arr.sort(function (a, b) {
      if (s === "name") return a.name.localeCompare(b.name, "ru");
      if (s === "region") return a.region.localeCompare(b.region, "ru") || b.avg - a.avg;
      if (s === "category") return a.category.localeCompare(b.category, "ru") || b.avg - a.avg;
      if (s === "order") return a.order - b.order;
      return b.avg - a.avg || a.order - b.order;
    });
    return arr;
  }

  /* ---------- legends ---------- */
  $("legColor").innerHTML = CATS.map(function (c) {
    return '<span class="lg-item"><span class="lg-dot" style="width:14px;height:14px;border-color:' + c.color + '"></span>' + esc(c.name) + "</span>";
  }).join("");
  $("legSize").innerHTML = SIZES.map(function (s) {
    var d = Math.max(s.r * 2 * 0.6, 8);
    return '<span class="lg-item"><span class="lg-dot" style="width:' + d + "px;height:" + d + 'px;border-color:#555"></span>' + s.label + "</span>";
  }).join("");

  /* ---------- map ---------- */
  var map = L.map("map", { maxZoom: 19, minZoom: 5, zoomSnap: 0.5, worldCopyJump: false, tap: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
  }).addTo(map);
  var SENEGAL_BOUNDS = L.latLngBounds([12.2, -17.7], [16.8, -11.3]);
  map.fitBounds(L.latLngBounds(country().bounds[0], country().bounds[1]));
  L.control.scale({ imperial: false }).addTo(map);

  var cluster = L.markerClusterGroup({
    showCoverageOnHover: false,
    maxClusterRadius: 50,
    disableClusteringAtZoom: 17,
    spiderfyOnMaxZoom: false,
    iconCreateFunction: function (c) {
      var n = c.getChildCount();
      var d = n < 5 ? 34 : n < 15 ? 40 : 46;
      return L.divIcon({ html: '<div class="cl">' + n + "</div>", className: "mkwrap", iconSize: [d, d] });
    }
  });
  map.addLayer(cluster);
  var struckGroup = L.layerGroup();
  map.addLayer(struckGroup);
  map.createPane("herePane");
  map.getPane("herePane").classList.add("here-pane");
  map.getPane("herePane").style.zIndex = 650;
  map.getPane("herePane").style.pointerEvents = "none";
  var mapEl = $("map");
  var ICON_FS_ON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M7 14H5v5h5v-2H7v-3zm12 0h-2v3h-3v2h5v-5zM7 7h3V5H5v5h2V7zm9-2v2h3v3h2V5h-5z"/></svg>';
  var ICON_FS_OFF = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>';
  function nativeFsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function isMapFs() { return nativeFsEl() === mapEl || mapEl.classList.contains("is-fs"); }
  function isIosLike() {
    var ua = navigator.userAgent || "";
    if (/iP(hone|od|ad)/.test(ua)) return true;
    return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  }
  function canNativeFs() {
    if (isIosLike()) return false;
    if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) return false;
    return typeof (mapEl.requestFullscreen || mapEl.webkitRequestFullscreen) === "function";
  }
  var fsScrollX = 0, fsScrollY = 0, fsSizeBound = false, fsEnterTimer = 0;
  function fsViewport() {
    var vv = window.visualViewport;
    return {
      w: Math.round((vv && vv.width) || window.innerWidth || document.documentElement.clientWidth || 0),
      h: Math.round((vv && vv.height) || window.innerHeight || document.documentElement.clientHeight || 0),
      top: Math.round((vv && vv.offsetTop) || 0),
      left: Math.round((vv && vv.offsetLeft) || 0)
    };
  }
  function applyCssFsBox() {
    if (!mapEl.classList.contains("is-fs")) return;
    var v = fsViewport();
    mapEl.style.position = "fixed";
    mapEl.style.top = v.top + "px";
    mapEl.style.left = v.left + "px";
    mapEl.style.right = "auto";
    mapEl.style.bottom = "auto";
    mapEl.style.width = v.w + "px";
    mapEl.style.height = v.h + "px";
    mapEl.style.maxHeight = "none";
    mapEl.style.minHeight = "0";
    mapEl.style.zIndex = "10000";
    layoutMap();
  }
  function clearCssFsBox() {
    mapEl.style.position = "";
    mapEl.style.top = "";
    mapEl.style.left = "";
    mapEl.style.right = "";
    mapEl.style.bottom = "";
    mapEl.style.width = "";
    mapEl.style.height = "";
    mapEl.style.maxHeight = "";
    mapEl.style.minHeight = "";
    mapEl.style.zIndex = "";
  }
  function onFsViewport() {
    if (mapEl.classList.contains("is-fs")) applyCssFsBox();
    else layoutMap();
  }
  function bindFsViewport(on) {
    if (on) {
      if (fsSizeBound) return;
      fsSizeBound = true;
      window.addEventListener("resize", onFsViewport);
      window.addEventListener("orientationchange", onFsViewport);
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", onFsViewport);
        window.visualViewport.addEventListener("scroll", onFsViewport);
      }
      return;
    }
    if (!fsSizeBound) return;
    fsSizeBound = false;
    window.removeEventListener("resize", onFsViewport);
    window.removeEventListener("orientationchange", onFsViewport);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener("resize", onFsViewport);
      window.visualViewport.removeEventListener("scroll", onFsViewport);
    }
  }
  function enterCssFs() {
    if (!mapEl.classList.contains("is-fs")) {
      mapEl.classList.add("is-fs");
      document.documentElement.classList.add("map-fs");
    }
    applyCssFsBox();
    updateFsBtn();
    bindFsViewport(true);
    requestAnimationFrame(function () {
      applyCssFsBox();
      setTimeout(applyCssFsBox, 50);
      setTimeout(applyCssFsBox, 250);
    });
  }
  function exitCssFs() {
    mapEl.classList.remove("is-fs");
    document.documentElement.classList.remove("map-fs");
    clearCssFsBox();
    updateFsBtn();
    bindFsViewport(false);
    layoutMap();
    window.scrollTo(fsScrollX, fsScrollY);
    requestAnimationFrame(function () {
      layoutMap();
      window.scrollTo(fsScrollX, fsScrollY);
    });
  }
  function enterMapFs() {
    if (isMapFs()) return;
    fsScrollX = window.scrollX || window.pageXOffset || 0;
    fsScrollY = window.scrollY || window.pageYOffset || 0;
    if (!canNativeFs()) {
      enterCssFs();
      return;
    }
    var req = mapEl.requestFullscreen || mapEl.webkitRequestFullscreen;
    try {
      var ret = req.call(mapEl);
      clearTimeout(fsEnterTimer);
      if (ret && typeof ret.catch === "function") {
        ret.catch(function () { enterCssFs(); });
        fsEnterTimer = setTimeout(function () { if (!isMapFs()) enterCssFs(); }, 400);
        return;
      }
      fsEnterTimer = setTimeout(function () { if (!isMapFs()) enterCssFs(); }, 250);
      return;
    } catch (e) {}
    enterCssFs();
  }
  function exitMapFs() {
    clearTimeout(fsEnterTimer);
    var exitFs = document.exitFullscreen || document.webkitExitFullscreen;
    if (nativeFsEl() && typeof exitFs === "function") {
      try { exitFs.call(document); } catch (e) {}
    }
    exitCssFs();
  }
  function toggleMapFs() { if (isMapFs()) exitMapFs(); else enterMapFs(); }
  var fsBtn = null;
  function updateFsBtn() {
    if (!fsBtn) return;
    var on = isMapFs();
    var label = on ? "Выйти из полноэкранного режима" : "Во весь экран";
    fsBtn.title = label;
    fsBtn.setAttribute("aria-label", label);
    fsBtn.innerHTML = on ? ICON_FS_OFF : ICON_FS_ON;
  }
  var FsControl = L.Control.extend({
    options: { position: "topleft" },
    onAdd: function () {
      var bar = L.DomUtil.create("div", "leaflet-bar leaflet-control leaflet-control-fs");
      var a = L.DomUtil.create("a", "", bar);
      a.href = "#";
      a.setAttribute("role", "button");
      fsBtn = a;
      updateFsBtn();
      L.DomEvent.disableClickPropagation(bar);
      L.DomEvent.disableScrollPropagation(bar);
      L.DomEvent.on(a, "click", L.DomEvent.preventDefault);
      L.DomEvent.on(a, "click", L.DomEvent.stopPropagation);
      L.DomEvent.on(a, "click", toggleMapFs);
      return bar;
    }
  });
  map.addControl(new FsControl());
  ["fullscreenchange", "webkitfullscreenchange"].forEach(function (ev) {
    document.addEventListener(ev, function () {
      clearTimeout(fsEnterTimer);
      if (nativeFsEl() !== mapEl) exitCssFs();
      else {
        mapEl.classList.remove("is-fs");
        document.documentElement.classList.remove("map-fs");
        clearCssFsBox();
        updateFsBtn();
        bindFsViewport(true);
        layoutMap();
        requestAnimationFrame(function () {
          layoutMap();
          setTimeout(function () { map.invalidateSize(); }, 200);
        });
      }
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isMapFs()) {
      exitMapFs();
    }
  });
  var markers = {};

  function makeIcon(p) {
    var sel = selectedId === p.id;
    var r = radiusOf(p.avg) * (sel ? 1.5 : 1);
    var d = Math.round(r * 2);
    var small = radiusOf(p.avg) < 9;
    var gone = struck[p.id];
    var c = p.cat.color;
    var cls = "mk" + (small ? " sm" : "") + (gone ? " gone" : "") + (sel ? " sel" : "");
    var style = "width:" + d + "px;height:" + d + "px;";
    var inner = "";
    if (gone) {
      style += "border-width:2px;border-color:#666;background:#fff;";
      inner = '<span class="mkx" aria-hidden="true">×</span>';
    } else if (small) {
      style += "background:" + c + ";border-width:1.5px;";
    } else {
      style += "border-width:" + (d > 40 ? 4 : 3) + "px;border-color:" + c + ";";
      if (p.photo && PHOTOS[p.id]) style += "background-image:url(" + PHOTOS[p.id] + ");";
      else inner = iconSvg(p.cat, c);
    }
    return L.divIcon({
      html: '<div class="' + cls + '" style="' + style + '">' + inner + "</div>",
      className: "mkwrap", iconSize: [d, d], iconAnchor: [d / 2, d / 2]
    });
  }
  function baseZ(p) { return Math.round((10 - p.avg) * 20); }
  function buildMarkers() {
    cluster.clearLayers();
    struckGroup.clearLayers();
    markers = {};
    PLACES.forEach(function (p) {
      var m = L.marker([p.lat, p.lon], { icon: makeIcon(p), zIndexOffset: baseZ(p), title: p.name, keyboard: true, riseOnHover: false });
      m.on("click", function () { select(p.id, { fromMap: true }); });
      markers[p.id] = m;
    });
  }
  buildMarkers();

  function refreshMarker(p) {
    var m = markers[p.id];
    m.setIcon(makeIcon(p));
    m.setZIndexOffset(selectedId === p.id ? 100000 : baseZ(p));
  }
  function syncMapMarkers(list) {
    var keep = {};
    list.forEach(function (p) { keep[p.id] = true; });
    var toRemove = [], toAdd = [], struckRemove = [], struckAdd = [];
    PLACES.forEach(function (p) {
      var m = markers[p.id];
      var inCluster = cluster.hasLayer(m);
      var inStruck = struckGroup.hasLayer(m);
      var wantLive = keep[p.id] && !struck[p.id];
      var wantStruck = keep[p.id] && !!struck[p.id] && showStruckOnMap;
      if (wantLive && !inCluster) toAdd.push(m);
      if (!wantLive && inCluster) toRemove.push(m);
      if (wantStruck && !inStruck) struckAdd.push(m);
      if (!wantStruck && inStruck) struckRemove.push(m);
    });
    if (toRemove.length) cluster.removeLayers(toRemove);
    if (toAdd.length) cluster.addLayers(toAdd);
    struckRemove.forEach(function (m) { struckGroup.removeLayer(m); });
    struckAdd.forEach(function (m) { struckGroup.addLayer(m); });
  }

  /* ---------- selection / card ---------- */
  var cardEl = $("card");
  function toast(msg, ms) {
    var t = document.createElement("div");
    t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, ms || 2200);
  }
  function copyText(text, btn) {
    function done() { toast("Скопировано: " + text); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove();
      if (ok) done(); else window.prompt("Выделите и скопируйте:", text);
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }
  function hoursText(p) { return p.hours ? p.hours : "нет данных"; }
  // Столбик «Local Guide» показывается только если у текущей страны есть места с такой оценкой (сейчас — Эритрея).
  function hasLocalGuide() {
    return PLACES.some(function (x) { return x.localGuide != null; });
  }
  function localGuideText(p) { return p.localGuide != null ? fmtScore(p.localGuide) : "—"; }
  function localGuideSuffix(p) { return hasLocalGuide() ? " · Local Guide " + localGuideText(p) : ""; }
  function renderCard() {
    var p = BY_ID[selectedId];
    if (!p) {
      cardEl.className = "card empty";
      cardEl.innerHTML = "";
      layoutMap();
      return;
    }
    cardEl.className = "card";
    var hasPhoto = !!(p.photo && PHOTOS[p.id]);
    var ph = hasPhoto
      ? '<div class="ph" role="img" aria-label="' + esc(p.name) + '" style="background-image:url(' + PHOTOS[p.id] + ')"></div>'
      : '<div class="ph" style="background:' + p.cat.color + '1f">' + iconSvg(p.cat, p.cat.color) + "</div>";
    // Фото в карточке — ссылка на страницу оригинала; авторство и лицензия показываются во всплывающей подсказке (title).
    if (hasPhoto && p.photoPage) {
      var credit = "Фото: " + (p.photoAuthor || "автор указан на странице файла") + (p.photoLicense ? ", " + p.photoLicense : "") + " — открыть оригинал";
      ph = '<a class="ph-link" href="' + esc(p.photoPage) + '" target="_blank" rel="noopener" title="' + esc(credit) + '" aria-label="' + esc(p.name + ". " + credit) + '">' + ph + "</a>";
    } else if (hasPhoto) {
      var creditNoLink = "Фото: " + (p.photoAuthor || "автор указан на странице файла") + (p.photoLicense ? ", " + p.photoLicense : "");
      ph = '<div class="ph-link" title="' + esc(creditNoLink) + '">' + ph + "</div>";
    }
    var osm = "https://www.openstreetmap.org/?mlat=" + p.lat + "&mlon=" + p.lon + "#map=16/" + p.lat + "/" + p.lon;
    cardEl.innerHTML =
      '<button class="close" type="button" aria-label="Закрыть" data-act="close">×</button>' + ph +
      '<div class="body"><h3><span class="card-name" title="Двойной клик выделяет название целиком">' + esc(p.name) + '</span>' + (struck[p.id] ? '<span class="card-erased"> (стёрто)</span>' : "") + "</h3>" +
      '<div class="meta"><span style="color:' + p.cat.color + '">●</span> ' + esc(p.region) + " · " + esc(p.category) + "</div>" +
      '<div class="facts"><div class="fact" data-fact="score"><span class="k">Балл</span> <b>' + fmt1(p.avg) + '</b> / 10</div>' +
      '<div class="fact' + (p.hours ? "" : " nodata") + '" data-fact="hours"><span class="k">Время работы</span> <span class="v">' + esc(hoursText(p)) + "</span></div></div>" +
      '<p class="desc">' + esc(p.desc) + "</p>" +
      '<div class="gps"><code class="mono">' + (p.coarse ? "≈ " : "") + gpsText(p) + '</code>' +
      '<button class="btn" type="button" data-act="copy">Копировать</button></div>' +
      (p.coarse ? '<div class="rts">≈ — координаты приблизительные (центр территории).</div>' : "") +
      '<div class="btns"><button class="btn" type="button" data-act="strike">' + (struck[p.id] ? "Вернуть" : "Стереть") + "</button>" +
      '<a class="btn" href="' + osm + '" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">Открыть в OSM</a></div>' +
      "</div>";
    layoutMap();
  }
  function layoutMap() {
    var wrap = document.querySelector(".mapwrap");
    if (wrap) wrap.classList.toggle("has-card", !!selectedId);
    requestAnimationFrame(function () {
      map.invalidateSize();
      setTimeout(function () { map.invalidateSize(); }, 200);
    });
  }
  // Двойной (и тройной) клик по названию в карточке выделяет ровно всё название места, без «(стёрто)» и соседних строк.
  function selectCardName(nameEl) {
    if (!nameEl || !nameEl.firstChild) return;
    var range = document.createRange();
    range.selectNodeContents(nameEl);
    var sel = window.getSelection();
    if (!sel) return;
    sel.removeAllRanges();
    sel.addRange(range);
  }
  cardEl.addEventListener("mousedown", function (e) {
    if (e.detail < 2 || e.button !== 0) return;
    var nameEl = e.target.closest ? e.target.closest(".card-name") : null;
    if (!nameEl && e.target.closest && e.target.closest("h3")) nameEl = e.target.closest("h3").querySelector(".card-name");
    if (!nameEl) return;
    e.preventDefault(); // не даём браузеру выделить одно слово или весь блок
    selectCardName(nameEl);
  });
  cardEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    var act = b.getAttribute("data-act"), p = BY_ID[selectedId];
    if (act === "close") select(null);
    else if (act === "copy" && p) copyText(gpsText(p), b);
    else if (act === "strike" && p) toggleStruck(p.id);
  });

  function select(id, opts) {
    opts = opts || {};
    var prev = selectedId;
    selectedId = id;
    if (prev && BY_ID[prev]) refreshMarker(BY_ID[prev]);
    if (id) {
      var p = BY_ID[id];
      refreshMarker(p);
      if (!opts.fromMap) {
        var m = markers[id];
        var go = function () { map.setView([p.lat, p.lon], Math.max(map.getZoom(), 12), { animate: true }); };
        if (cluster.hasLayer(m)) cluster.zoomToShowLayer(m, function () { map.panTo([p.lat, p.lon]); if (map.getZoom() < 12) map.setZoom(12); });
        else go();
        if (opts.scroll !== false) $("map").scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    renderCard();
    updateRowSelection();
  }

  /* ---------- list ---------- */
  var listEl = $("list");
  function thumbHtml(p) {
    if (p.photo && PHOTOS[p.id]) return '<div class="thumb" style="background-image:url(' + PHOTOS[p.id] + ')"></div>';
    return '<div class="thumb" style="background:' + p.cat.color + '1f">' + iconSvg(p.cat, p.cat.color) + "</div>";
  }
  function rowHtml(p) {
    return '<div class="row' + (struck[p.id] ? " gone" : "") + (selectedId === p.id ? " sel" : "") + '" data-id="' + p.id + '" style="--cat:' + p.cat.color + '">' +
      '<div class="c1">' + thumbHtml(p) + '<div class="tx"><div class="nm">' + esc(p.name) + '</div><div class="gpsl mono">' + (p.coarse ? "≈ " : "") + gpsText(p) +
      ' <button type="button" data-act="copy">копировать</button></div></div></div>' +
      '<div class="c2"><div class="rc">' + esc(p.region) + " · " + esc(p.category) + '</div><div class="ds">' + esc(p.desc) + '</div><div class="hrl' + (p.hours ? "" : " nodata") + '"><span class="k">Время работы:</span> ' + esc(hoursText(p)) + '</div><button class="more" type="button" data-act="more" hidden>ещё</button></div>' +
      '<div class="c3"><div class="avgv">' + fmt1(p.avg) + '</div>' +
      '<button class="btn" type="button" data-act="strike">' + (struck[p.id] ? "Вернуть" : "Стереть") + "</button>" +
      '<div class="rt">TripAdvisor ' + (p.ta != null ? fmt1(p.ta) : "—") + " · Google " + (p.google != null ? fmt1(p.google) : "—") + " · свой " + p.own + localGuideSuffix(p) + "</div></div></div>";
  }
  function updateRowSelection() {
    var rows = listEl.querySelectorAll(".row");
    for (var i = 0; i < rows.length; i++) rows[i].classList.toggle("sel", rows[i].getAttribute("data-id") === selectedId);
  }
  function renderList(list) {
    listEl.innerHTML = list.map(rowHtml).join("");
    $("empty").hidden = list.length > 0;
    if (!list.length) {
      $("empty").textContent = !PLACES.length && !isSenegal()
        ? (!countryLoaded(countrySlug) && !countryLoadError[countrySlug] ? "Загружаю места…" : "Для страны «" + country().label + "» места пока не добавлены.")
        : "Ничего не найдено. Измените фильтры.";
    }
    // show «ещё» only for clamped descriptions
    var ds = listEl.querySelectorAll(".ds");
    for (var i = 0; i < ds.length; i++) {
      if (ds[i].scrollHeight > ds[i].clientHeight + 2) ds[i].parentNode.querySelector(".more").hidden = false;
    }
  }
  listEl.addEventListener("click", function (e) {
    var row = e.target.closest(".row");
    if (!row) return;
    var id = row.getAttribute("data-id");
    var b = e.target.closest("[data-act]");
    if (b) {
      var act = b.getAttribute("data-act");
      if (act === "strike") toggleStruck(id);
      else if (act === "copy") copyText(gpsText(BY_ID[id]));
      else if (act === "more") {
        var ds = row.querySelector(".ds"); var open = ds.classList.toggle("open");
        b.textContent = open ? "свернуть" : "ещё";
      }
      return;
    }
    select(id);
  });

  /* ---------- struck handling ---------- */
  function toggleStruck(id) {
    if (!BY_ID[id]) return;
    var slug = countrySlug;
    var was = !!struck[id];
    if (was) delete struck[id]; else struck[id] = true;
    saveState();
    refreshAll();
    var action = was ? "restore" : "erase";
    if (!remoteReady()) {
      // Стирание доедет через union-merge при следующей успешной синхронизации.
      // Возврат merge не умеет: его нужно отправить отдельным POST, поэтому повторяем sync.
      scheduleErasedSync(1500);
      if (was) toast("Нет связи с общим списком, повторяю сохранение.", 3000);
      return;
    }
    postErasedRetry({ id: id, action: action }, 3).then(function (ids) {
      applyErasedIds(ids, { slug: slug });
    }).catch(function () {
      if (slug !== countrySlug) return;
      if (was) {
        struck[id] = true;
        saveState();
        refreshAll();
        toast("Не удалось вернуть место в общий список.", 4000);
      } else {
        // Локальное стирание оставляем и позже докидываем в общий список через merge.
        toast("Не удалось сразу записать в общий список. Повторю синхронизацию.", 4000);
        scheduleErasedSync(1500);
      }
    });
  }
  $("btnRestore").addEventListener("click", function () {
    var slug = countrySlug;
    var prev = struckIds();
    if (!prev.length) return;
    struck = {}; saveState(); refreshAll();
    if (!remoteReady()) {
      applyErasedIds(prev, { slug: slug });
      toast("Нет связи с общим списком, «Вернуть все» пока не сохранилось.", 4000);
      scheduleErasedSync(1500);
      return;
    }
    // Сервер возвращает все стёртые id только этой страны (остальные страны не трогаются).
    postErasedRetry({ action: "restoreAll", country: slug }, 3).then(function (ids) {
      applyErasedIds(ids, { slug: slug });
    }).catch(function () {
      applyErasedIds(prev, { slug: slug });
      toast("Не удалось вернуть все места в общий список.", 4000);
    });
  });
  $("btnHide").addEventListener("click", function () {
    showStruckOnMap = !showStruckOnMap;
    if (showStruckOnMap) hideStruck = false;
    saveState();
    refreshAll();
  });

  /* ---------- «Вы здесь» ---------- */
  var HERE_ICON = L.divIcon({
    html: '<div class="here-mk"><span class="here-pulse" aria-hidden="true"></span><span class="here-dot"></span><span class="here-label">Вы здесь</span></div>',
    className: "mkwrap here-icon",
    iconSize: [56, 56],
    iconAnchor: [28, 28]
  });
  var HERE_OPTS_HI = { enableHighAccuracy: true, maximumAge: 15000, timeout: 45000 };
  var HERE_OPTS_LO = { enableHighAccuracy: false, maximumAge: 60000, timeout: 60000 };
  var HERE_DENIED = "Нет доступа к геолокации. Разрешите доступ этому сайту в настройках браузера. На iPhone: Настройки → Конфиденциальность и безопасность → Службы геолокации — включите их и разрешите для Safari или Chrome. На Android: включите Местоположение и в разрешениях браузера разрешите геолокацию для этого сайта.";
  var hereWatchId = null;
  var hereMarker = null;
  var hereCircle = null;
  var hereCentered = false;
  var hereOn = false;
  var hereHighAccuracy = true;
  var hereRetryTimer = null;
  var hereStatusHideTimer = null;
  function hereSupported() {
    return !!(navigator.geolocation && typeof navigator.geolocation.watchPosition === "function");
  }
  function hereErrorMessage(err) {
    if (!hereSupported()) return "Браузер не поддерживает геолокацию.";
    if (!window.isSecureContext) return "Геолокация работает только по безопасному соединению (HTTPS).";
    var code = err && err.code;
    if (code === 1) return HERE_DENIED;
    if (code === 2) return "Не удалось определить местоположение. Проверьте, что геолокация включена, и по возможности выйдите на открытое место.";
    if (code === 3) return "Точный GPS пока не ответил. Пробую менее точный режим, поиск не выключается.";
    return "Не удалось определить местоположение.";
  }
  function setHereStatus(msg, kind) {
    var el = $("hereStatus");
    if (hereStatusHideTimer) { clearTimeout(hereStatusHideTimer); hereStatusHideTimer = null; }
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.className = "here-status";
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.className = "here-status on " + (kind || "info");
    el.textContent = msg;
  }
  function updateHereBtn() {
    var btn = $("btnHere");
    if (!btn) return;
    if (!hereOn) btn.textContent = "📍 Где я";
    else if (!hereMarker) btn.textContent = "📍 Ищу…";
    else btn.textContent = "Скрыть «Вы здесь»";
    btn.setAttribute("aria-pressed", hereOn ? "true" : "false");
  }
  function clearHereWatch() {
    if (hereRetryTimer) { clearTimeout(hereRetryTimer); hereRetryTimer = null; }
    if (hereWatchId != null && navigator.geolocation && typeof navigator.geolocation.clearWatch === "function") {
      navigator.geolocation.clearWatch(hereWatchId);
    }
    hereWatchId = null;
  }
  function stopHere() {
    clearHereWatch();
    if (hereMarker) { map.removeLayer(hereMarker); hereMarker = null; }
    if (hereCircle) { map.removeLayer(hereCircle); hereCircle = null; }
    hereCentered = false;
    hereOn = false;
    hereHighAccuracy = true;
    updateHereBtn();
    setHereStatus("", "");
  }
  function onHerePos(pos) {
    if (!hereOn || !pos || !pos.coords) return;
    var c = pos.coords;
    if (typeof c.latitude !== "number" || typeof c.longitude !== "number") return;
    var latlng = L.latLng(c.latitude, c.longitude);
    var acc = typeof c.accuracy === "number" && isFinite(c.accuracy) && c.accuracy > 0 ? c.accuracy : 0;
    if (!hereMarker) {
      hereMarker = L.marker(latlng, {
        icon: HERE_ICON,
        pane: "herePane",
        zIndexOffset: 200000,
        keyboard: false,
        interactive: false,
        title: "Вы здесь",
        alt: "Вы здесь"
      }).addTo(map);
    } else {
      hereMarker.setLatLng(latlng);
    }
    if (acc > 0) {
      if (!hereCircle) {
        hereCircle = L.circle(latlng, {
          radius: acc,
          color: "#1a73e8",
          weight: 1,
          fillColor: "#1a73e8",
          fillOpacity: 0.12,
          interactive: false,
          pane: "overlayPane"
        }).addTo(map);
      } else {
        hereCircle.setLatLng(latlng);
        hereCircle.setRadius(acc);
      }
    } else if (hereCircle) {
      map.removeLayer(hereCircle);
      hereCircle = null;
    }
    if (!hereCentered) {
      hereCentered = true;
      map.setView(latlng, Math.max(map.getZoom(), 14), { animate: true });
    }
    updateHereBtn();
    setHereStatus("Местоположение найдено.", "info");
    hereStatusHideTimer = setTimeout(function () { if (hereMarker) setHereStatus("", ""); }, 2500);
  }
  function startHereWatch(highAccuracy) {
    if (!hereOn || !hereSupported()) return;
    hereHighAccuracy = !!highAccuracy;
    if (hereWatchId != null && navigator.geolocation && typeof navigator.geolocation.clearWatch === "function") {
      navigator.geolocation.clearWatch(hereWatchId);
      hereWatchId = null;
    }
    var opts = hereHighAccuracy ? HERE_OPTS_HI : HERE_OPTS_LO;
    var watchId = navigator.geolocation.watchPosition(onHerePos, function (err) {
      if (hereWatchId !== watchId) return;
      onHereWatchError(err);
    }, opts);
    hereWatchId = watchId;
  }
  function onHereWatchError(err) {
    if (!hereOn) return;
    var code = err && err.code;
    if (code === 1) {
      stopHere();
      setHereStatus(HERE_DENIED, "error");
      return;
    }
    if (hereHighAccuracy && (code === 2 || code === 3 || !code)) {
      setHereStatus(hereErrorMessage(err), "warn");
      startHereWatch(false);
      return;
    }
    if (hereMarker) {
      setHereStatus("Временный сбой геолокации, оставляю последнюю точку и продолжаю поиск.", "warn");
    } else {
      setHereStatus("Пока не удалось определить местоположение. Поиск продолжается — выйдите на открытое место и проверьте, что геолокация включена.", "warn");
    }
    if (!hereRetryTimer) {
      hereRetryTimer = setTimeout(function () {
        hereRetryTimer = null;
        if (hereOn) startHereWatch(false);
      }, 4000);
    }
  }
  function startHere() {
    if (!hereSupported() || !window.isSecureContext) {
      var msg = hereErrorMessage();
      setHereStatus(msg, "error");
      toast(msg, 5000);
      stopHere();
      if ($("hereStatus")) setHereStatus(msg, "error");
      return;
    }
    hereOn = true;
    hereCentered = false;
    hereHighAccuracy = true;
    updateHereBtn();
    setHereStatus("Ищу местоположение… Если браузер спросит — разрешите доступ.", "info");
    // Оба вызова синхронно из обработчика клика — иначе iOS может не показать запрос разрешения.
    try {
      navigator.geolocation.getCurrentPosition(onHerePos, function (err) {
        if (!hereOn) return;
        if (err && err.code === 1) onHereWatchError(err);
      }, HERE_OPTS_HI);
    } catch (e) {}
    startHereWatch(true);
  }
  $("btnHere").addEventListener("click", function () {
    if (hereOn) stopHere();
    else startHere();
  });
  updateHereBtn();

  function struckCount() { return Object.keys(struck).length; }
  function refreshAll() {
    var n = PLACES.length, s = struckCount();
    $("counter").innerHTML = !n && !isSenegal()
      ? (countryLoadError[countrySlug]
        ? "Не удалось загрузить места для страны «" + esc(country().label) + "». Обновите страницу."
        : (!countryLoaded(countrySlug) ? "Загружаю места: " + esc(country().label) + "…" : "Мест пока нет: список для страны «" + esc(country().label) + "» ещё не заполнен."))
      : "Осталось <b>" + (n - s) + "</b> из " + n + " · стёрто <b>" + s + "</b>";
    var namesEl = $("erasedNames");
    if (namesEl) {
      if (!s) { namesEl.hidden = true; namesEl.innerHTML = ""; }
      else {
        namesEl.hidden = false;
        namesEl.innerHTML = "Стёртые места (" + s + "): " + struckIds().map(function (id) {
          return esc(BY_ID[id] ? BY_ID[id].name : id);
        }).join(", ");
      }
    }
    $("btnHide").textContent = showStruckOnMap ? "Скрыть стёртые на карте" : "Показать стёртые на карте";
    $("btnHide").disabled = s === 0;
    $("btnRestore").disabled = s === 0;
    $("btnRestore").textContent = s ? "Вернуть все (" + s + ")" : "Вернуть все";
    ["dlKml", "dlGpx", "dlCsv"].forEach(function (i) { $(i).disabled = n - s === 0; });
    var list = visiblePlaces();
    if (shownCountEl) shownCountEl.textContent = "Показано " + list.length + " из " + n;
    if (selectedId && !list.some(function (p) { return p.id === selectedId; })) selectedId = null;
    // По умолчанию стёртые только в списке; на карту возвращаются кнопкой «Показать стёртые на карте».
    var onMap = list.filter(function (p) { return !struck[p.id] || showStruckOnMap; });
    syncMapMarkers(onMap);
    onMap.forEach(refreshMarker);
    renderList(list);
    renderCard();
  }
  [fCat, fReg, fSort].forEach(function (el) { el.addEventListener("change", refreshAll); });
  var qT; qEl.addEventListener("input", function () { clearTimeout(qT); qT = setTimeout(refreshAll, 150); });

  /* ---------- exports (non-struck places only) ---------- */
  function remaining() { return PLACES.filter(function (p) { return !struck[p.id]; }); }
  function xml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function download(name, mime, text) {
    var blob = new Blob([text], { type: mime });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function descFor(p) { return p.region + ". " + p.desc + " Среднее " + fmt1(p.avg) + "."; }
  $("dlKml").addEventListener("click", function () {
    var r = remaining();
    var kml = '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document>\n<name>Места ' + xml(country().gen) + ' (' + r.length + ')</name>\n' +
      r.map(function (p) {
        return "<Placemark><name>" + xml(p.name) + "</name><description>" + xml(descFor(p)) + "</description><Point><coordinates>" + p.lon + "," + p.lat + ",0</coordinates></Point></Placemark>";
      }).join("\n") + "\n</Document>\n</kml>\n";
    download(country().file + ".kml", "application/vnd.google-earth.kml+xml", kml);
  });
  $("dlGpx").addEventListener("click", function () {
    var r = remaining();
    var gpx = '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="senegal-top100-map" xmlns="http://www.topografix.com/GPX/1/1">\n' +
      (isSenegal() ? "" : "<metadata><name>Места " + xml(country().gen) + " (" + r.length + ")</name></metadata>\n") +
      r.map(function (p) {
        return '<wpt lat="' + p.lat + '" lon="' + p.lon + '"><name>' + xml(p.name) + "</name><desc>" + xml(descFor(p)) + "</desc></wpt>";
      }).join("\n") + "\n</gpx>\n";
    download(country().file + ".gpx", "application/gpx+xml", gpx);
  });
  $("dlCsv").addEventListener("click", function () {
    var r = remaining();
    function q(v) { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var lg = hasLocalGuide();
    var lines = ["name,latitude,longitude,region,category,tripadvisor,google,own," + (lg ? "local_guide," : "") + "average,hours"].concat(r.map(function (p) {
      var vals = [p.name, p.lat, p.lon, p.region, p.category, p.ta, p.google, p.own];
      if (lg) vals.push(p.localGuide);
      vals.push(p.avg, p.hours);
      return vals.map(q).join(",");
    }));
    download(country().file + ".csv", "text/csv;charset=utf-8", "\ufeff" + lines.join("\n") + "\n");
  });

  /* ---------- credits list ---------- */
  function renderCredits() {
    $("creditList").innerHTML = PLACES.filter(function (p) { return p.photo; }).map(function (p) {
      return "<li>" + esc(p.name) + " — файл «" + esc(p.photoFile) + "», " + esc(p.photoAuthor || "автор — на странице файла") +
      (p.photoLicense ? ", " + (p.photoLicenseUrl ? '<a href="' + esc(p.photoLicenseUrl) + '" target="_blank" rel="noopener">' + esc(p.photoLicense) + "</a>" : esc(p.photoLicense)) : "") +
      ' · <a href="' + esc(p.photoPage) + '" target="_blank" rel="noopener">страница файла</a></li>';
    }).join("");
  }
  renderCredits();

  /* ---------- country selector ---------- */
  var countrySelect = $("countrySelect");
  var SENEGAL_LEAD = $("pageLead") ? $("pageLead").innerHTML : "";
  var SENEGAL_SOURCES = $("sourcesText") ? $("sourcesText").innerHTML : "";
  var SENEGAL_LINKS = $("sourcesLinks") ? $("sourcesLinks").innerHTML : "";
  var SOURCES = {
    togo: {
      desc: "министерство туризма Того",
      links: [
        ["https://whc.unesco.org/en/statesparties/tg", "UNESCO: объекты в Того"],
        ["https://www.togo-tourisme.com/", "Туризм Того"],
        ["https://www.gov.uk/foreign-travel-advice/togo", "UK FCDO: советы путешественникам"],
        ["https://www.lonelyplanet.com/togo", "Lonely Planet: Togo"]
      ]
    },
    benin: {
      desc: "материалы по туризму Бенина",
      links: [
        ["https://whc.unesco.org/en/statesparties/bj", "UNESCO: объекты в Бенине"],
        ["https://www.gouv.bj/", "Правительство Бенина"],
        ["https://www.gov.uk/foreign-travel-advice/benin", "UK FCDO: советы путешественникам"],
        ["https://www.lonelyplanet.com/benin", "Lonely Planet: Benin"]
      ]
    },
    yemen: {
      desc: "материалы по туризму Йемена и Сокотры",
      links: [
        ["https://whc.unesco.org/en/statesparties/ye", "UNESCO: объекты в Йемене"],
        ["https://www.gov.uk/foreign-travel-advice/yemen", "UK FCDO: советы путешественникам"],
        ["https://www.lonelyplanet.com/yemen", "Lonely Planet: Yemen"]
      ]
    },
    eritrea: {
      desc: "материалы по туризму Эритреи",
      links: [
        ["https://whc.unesco.org/en/statesparties/er", "UNESCO: объекты в Эритрее"],
        ["https://www.gov.uk/foreign-travel-advice/eritrea", "UK FCDO: советы путешественникам"],
        ["https://www.lonelyplanet.com/eritrea", "Lonely Planet: Eritrea"]
      ]
    }
  };
  function updateSources() {
    var st = $("sourcesText"), sl = $("sourcesLinks");
    if (isSenegal() || !SOURCES[countrySlug]) {
      if (st) st.innerHTML = SENEGAL_SOURCES;
      if (sl) sl.innerHTML = SENEGAL_LINKS;
      return;
    }
    var c = country(), src = SOURCES[countrySlug];
    if (st) {
      st.textContent = "Координаты взяты из Wikipedia, Wikidata и OpenStreetMap и проверены на попадание в границы " + c.gen +
        (countrySlug === "yemen" ? ", включая остров Сокотра" : "") +
        " и нужный регион. Рейтинги TripAdvisor и Google — только там, где удалось найти их на страницах или в фрагментах поиска 2024–2026 годов; остальные не домысливались. Описания опираются на ЮНЕСКО, " +
        src.desc + ", Lonely Planet и актуальные путеводители.";
    }
    if (sl) {
      sl.innerHTML = src.links.map(function (l) {
        return '<li><a href="' + esc(l[0]) + '" target="_blank" rel="noopener">' + esc(l[1]) + "</a></li>";
      }).join("");
    }
  }
  function updateCountryUi() {
    var c = country();
    if (countrySelect) countrySelect.value = countrySlug;
    var title = c.title;
    if ($("pageTitle")) $("pageTitle").textContent = title;
    document.title = title + " — карта";
    if ($("pageLead")) {
      if (isSenegal()) $("pageLead").innerHTML = SENEGAL_LEAD;
      else if (!countryLoaded(countrySlug) && !countryLoadError[countrySlug]) $("pageLead").textContent = "Карта " + c.gen + " (OpenStreetMap). Загружаю список мест…";
      else if (!PLACES.length) $("pageLead").textContent = "Карта " + c.gen + " (OpenStreetMap). Список мест для этой страны пока пуст.";
      else $("pageLead").innerHTML = SENEGAL_LEAD;
    }
    if ($("senegalWarn")) $("senegalWarn").hidden = !isSenegal();
    if (mapEl) mapEl.setAttribute("aria-label", "Карта " + c.gen);
    var ce = $("countryEmpty");
    if (ce) {
      var pending = !isSenegal() && !PLACES.length;
      ce.hidden = !pending;
      ce.textContent = !pending ? "" : (countryLoadError[countrySlug]
        ? c.label + ": не удалось загрузить места"
        : (!countryLoaded(countrySlug) ? c.label + ": загружаю места…" : c.label + ": места пока не добавлены"));
    }
    updateSources();
    updateLocalGuideUi();
    updateLgFilterUi();
  }
  var lgFilterEl = $("lgFilter");
  function updateLgFilterUi() {
    if (!lgFilterEl) return;
    var lg = hasLocalGuide();
    if (!lg) lgMode = "all";
    lgFilterEl.hidden = !lg;
    if (!lg) return;
    var withLg = PLACES.filter(function (p) { return p.localGuide != null; }).length;
    var counts = { all: PLACES.length, only: withLg, without: PLACES.length - withLg };
    var labels = { all: "Все", only: "Только Local Guide", without: "Без Local Guide" };
    var btns = lgFilterEl.querySelectorAll(".lg-btn");
    for (var i = 0; i < btns.length; i++) {
      var m = btns[i].getAttribute("data-lg");
      btns[i].innerHTML = labels[m] + ' <span class="n">' + counts[m] + "</span>";
      btns[i].classList.toggle("on", m === lgMode);
      btns[i].setAttribute("aria-pressed", m === lgMode ? "true" : "false");
    }
  }
  if (lgFilterEl) {
    lgFilterEl.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".lg-btn") : null;
      if (!b || !lgFilterEl.contains(b)) return;
      lgMode = b.getAttribute("data-lg") || "all";
      updateLgFilterUi();
      refreshAll();
    });
  }

  // Заголовок колонки «Рейтинги» и текст «Как считается среднее» для стран с оценкой Local Guide.
  var AVG_HOW_BASE = null;
  function updateLocalGuideUi() {
    var lg = hasLocalGuide();
    var head = $("ratingsHead");
    if (head) head.textContent = lg ? "Рейтинги · Local Guide" : "Рейтинги";
    var how = $("avgHowText");
    if (!how) return;
    if (AVG_HOW_BASE == null) AVG_HOW_BASE = how.textContent;
    how.textContent = AVG_HOW_BASE + (lg
      ? " Для " + country().gen + " добавлена оценка Local Guide (из 10) по маршруту местного туроператора Dahlak Travel & Tours: места из этого маршрута получают 10, остальные — прочерк. Если оценка Local Guide есть, она входит в среднее арифметическое наравне с остальными."
      : "");
  }
  function applyCountry(slug, opts) {
    opts = opts || {};
    if (!COUNTRY_BY_SLUG[slug]) slug = "senegal";
    if (slug !== countrySlug) {
      saveState(); // сохраняем состояние прежней страны под её собственными ключами
      countrySlug = slug;
      remoteErasedReady = false;
      remoteErasedSlug = null;
      setCountryPlaces();
      loadState();
      selectedId = null;
      fCat.value = ""; fReg.value = ""; qEl.value = "";
      lgMode = "all";
      fillFilterOptions();
      buildMarkers();
      renderCredits();
      updateScoreUi();
    }
    updateCountryUi();
    if (!opts.keepView) {
      try { map.stop(); } catch (e) {}
      map.invalidateSize();
      map.fitBounds(L.latLngBounds(country().bounds[0], country().bounds[1]), { animate: false });
    }
    refreshAll();
    if (!isSenegal() && !countryLoaded(slug)) {
      ensureCountryData(slug);
    } else if (!remoteReady()) {
      syncErasedFromServer();
    }
  }
  function ensureCountryData(slug) {
    return loadCountryData(slug).then(function () {
      if (countrySlug !== slug) return;
      setCountryPlaces();
      loadState();
      selectedId = null;
      fillFilterOptions();
      buildMarkers();
      renderCredits();
      updateScoreUi();
      updateCountryUi();
      refreshAll();
      syncErasedFromServer();
    }, function () {
      if (countrySlug !== slug) return;
      updateCountryUi();
      refreshAll();
    });
  }
  function urlForCountry(slug) {
    var url = new URL(window.location.href);
    if (slug === "senegal") url.searchParams.delete("country");
    else url.searchParams.set("country", slug);
    return url.pathname + url.search + url.hash;
  }
  if (countrySelect) {
    countrySelect.value = countrySlug;
    countrySelect.addEventListener("change", function () {
      var slug = COUNTRY_BY_SLUG[countrySelect.value] ? countrySelect.value : "senegal";
      var next = urlForCountry(slug);
      if (next !== window.location.pathname + window.location.search + window.location.hash) {
        try { history.pushState({ country: slug }, "", next); } catch (e) {}
      }
      applyCountry(slug);
    });
  }
  window.addEventListener("popstate", function () {
    applyCountry(countryFromUrl());
  });
  updateCountryUi();

  refreshAll();
  if (!isSenegal()) ensureCountryData(countrySlug);
  else syncErasedFromServer();
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && !remoteReady()) scheduleErasedSync(300);
  });
  window.addEventListener("online", function () { scheduleErasedSync(300); });
  window.__senegal = { country: function () { return countrySlug; }, map: map, cluster: cluster, markers: markers, select: select, places: PLACES, startHere: startHere, stopHere: stopHere, syncErasedFromServer: syncErasedFromServer, visiblePlaces: visiblePlaces, setScoreRange: setScoreRange, scoreRange: function () { return { min: scoreMinT / 10, max: scoreMaxT / 10, minTenths: scoreMinT, maxTenths: scoreMaxT }; }, hereState: function () { return { on: hereOn, watchId: hereWatchId, hasMarker: !!hereMarker, hasCircle: !!hereCircle, centered: hereCentered, highAccuracy: hereHighAccuracy, btn: ($("btnHere") || {}).textContent || "", status: ($("hereStatus") && !$("hereStatus").hidden) ? $("hereStatus").textContent : "", latlng: hereMarker ? hereMarker.getLatLng() : null }; } };
})();
