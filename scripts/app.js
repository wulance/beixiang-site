/* ==========================================================================
   BEIXIANG® ATELIER — INTERACTION, PARALLAX & B2B SAMPLE ENGINE v3.0
   ========================================================================== */

(function () {
  const DATA = window.BEIXIANG_ATELIER;
  if (!DATA) return;

  const state = {
    lang: "zh",
    heroKey: null,
    universeCat: "all",
    fabricId: DATA.fabrics[0].id,
    factoryCat: "gardener",
    oem: {
      s1: DATA.oemOptions.s1[0].id,
      s2: DATA.oemOptions.s2[0].id,
      s3: DATA.oemOptions.s3[0].id,
      s4: DATA.oemOptions.s4[0].id,
      qty: 1000
    },
    activeModalBear: null,
    modalSize: "",
    modalPack: "",
    bag: []
  };

  try {
    const saved = JSON.parse(localStorage.getItem("beixiang_v3_bag") || "[]");
    if (Array.isArray(saved)) state.bag = saved;
  } catch (_) {}

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function persistBag() {
    try {
      localStorage.setItem("beixiang_v3_bag", JSON.stringify(state.bag));
    } catch (_) {}
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function t(key) {
    return (DATA.i18n[state.lang] && DATA.i18n[state.lang][key]) || key;
  }

  function applyI18n() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    $$("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      const val = t(key);
      if (val.includes("<")) {
        node.innerHTML = val;
      } else {
        node.textContent = val;
      }
    });
    const input = $("#buyerContact");
    if (input) {
      input.placeholder =
        state.lang === "zh"
          ? "您的称呼 / 品牌名称 / 微信、WhatsApp 或邮箱"
          : "Your Name / Brand / Email or WhatsApp";
    }
    $$("#langToggle .lang-opt").forEach((el) => {
      el.classList.toggle("active", el.dataset.lang === state.lang);
    });
  }

  /* ========================================================================
     01. HERO: FOUR BEARS ON ONE FLOOR, TEAR-OFF BIRTHDAY, SEASONAL LEAD
     ======================================================================== */
  const HERO = DATA.hero;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const heroName = (h) => h.key.charAt(0).toUpperCase() + h.key.slice(1);
  const heroByKey = (key) => HERO.lineup.find((h) => h.key === key);
  const heroIndex = (key) => HERO.lineup.findIndex((h) => h.key === key);
  const keyForBearId = (id) => (HERO.lineup.find((h) => h.bearId === id) || {}).key || "";

  function seasonFor(date) {
    const md = String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
    return HERO.seasonalLead.find((r) => md >= r.from && md <= r.to) || HERO.seasonalLead.find((r) => r.bear === HERO.fallback);
  }

  // "Today" is the visitor's date; ?date=YYYY-MM-DD previews a season; ?bear=<key> forces the lead.
  const query = new URLSearchParams(window.location.search);
  const dateParam = query.get("date") || "";
  const TODAY = /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? new Date(dateParam + "T12:00:00") : new Date();
  const SEASON = seasonFor(TODAY);
  state.heroKey = heroByKey(query.get("bear")) ? query.get("bear") : SEASON.bear;

  /* Floor placement: the lead stands at 0, neighbours at ±1, the fourth waits behind (2). */
  function placeFloor() {
    const n = HERO.lineup.length;
    const a = heroIndex(state.heroKey);
    $$("#heroFloor .bx-floor-item").forEach((el) => {
      const i = heroIndex(el.dataset.key);
      const off = ((i - a + n + 1) % n) - 1;
      el.dataset.off = String(off);
      el.dataset.place = off === 0 ? "lead" : Math.abs(off) === 1 ? "side" : "back";
      const lead = off === 0;
      el.setAttribute("aria-hidden", lead ? "false" : "true");
      const img = el.querySelector("img");
      img.alt = lead ? heroByKey(el.dataset.key)[state.lang].alt : "";
    });
  }

  function renderHeroTabs() {
    const tabs = $("#heroTabs");
    if (!tabs) return;
    const a = heroIndex(state.heroKey);
    tabs.innerHTML =
      `<span class="bx-tab-marker" style="--i:${a}" aria-hidden="true"></span>` +
      HERO.lineup
        .map((h) => {
          const on = h.key === state.heroKey;
          return `
          <button type="button" class="bx-tab" role="tab" id="heroTab-${h.key}" data-hero-key="${h.key}"
                  aria-selected="${on}" aria-controls="heroPanel" tabindex="${on ? 0 : -1}">
            <span class="bx-t-date bx-note">${h.date}</span>
            <span class="bx-t-name">${heroName(h)}<span class="bx-t-series bx-note">${h[state.lang].series}</span></span>
            <img src="${h.img}" alt="" width="${h.w}" height="${h.h}" loading="lazy">
          </button>`;
        })
        .join("");
  }

  function updateTabs() {
    const a = heroIndex(state.heroKey);
    const marker = $("#heroTabs .bx-tab-marker");
    if (marker) marker.style.setProperty("--i", a);
    $$("#heroTabs .bx-tab").forEach((t) => {
      const on = t.dataset.heroKey === state.heroKey;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
  }

  function renderHeroText() {
    const h = heroByKey(state.heroKey);
    const d = h[state.lang];
    const n = heroName(h);
    const zh = state.lang === "zh";
    $("#hero").dataset.bear = h.key;
    $("#heroNo").textContent = `No.${h.no} / 04`;
    $("#heroDate").textContent = h.date;
    const nameEl = $("#heroName");
    nameEl.setAttribute("aria-label", n);
    nameEl.innerHTML = Array.from(n)
      .map((c, i) => `<span class="bx-l" style="--i:${i}" aria-hidden="true">${c}</span>`)
      .join("");
    $("#heroFullName").textContent = d.full;
    $("#heroBio").textContent = d.bio;
    $("#heroSpecs").innerHTML = [d.fabric, h.size, zh ? `起订 ${h.moq} 件` : `MOQ ${h.moq} pcs`]
      .map((x) => `<li>${x}</li>`)
      .join("");
    $("#heroMeetBtn").innerHTML = `${zh ? "认识" : "Meet"} ${n} <span class="bx-arrow" aria-hidden="true">→</span>`;
    $("#heroCustomBtn").textContent = zh ? `以 ${n} 为原型定制` : `Customise ${n}`;
    $("#heroPanel").setAttribute("aria-labelledby", `heroTab-${h.key}`);
  }

  /* The birthday is a tear-off calendar: the next page goes in underneath, the old one falls. */
  function turnCalendar(date) {
    const pages = $("#heroCal");
    if (!pages) return;
    const current = pages.querySelector(".bx-cal-page:not(.is-tearing)");
    if (current && current.textContent === date) return;
    const next = document.createElement("p");
    next.className = "bx-cal-page";
    next.textContent = date;
    if (!current || reduceMotion.matches) {
      pages.innerHTML = "";
      pages.appendChild(next);
      return;
    }
    pages.querySelectorAll(".is-tearing").forEach((el) => el.remove());
    current.style.color = getComputedStyle(current).color;
    // A page that arrived as "is-next" must lose that class, or its animation wins over the tear.
    current.classList.remove("is-next");
    next.classList.add("is-next");
    next.addEventListener("animationend", () => next.classList.remove("is-next"), { once: true });
    pages.insertBefore(next, current);
    current.classList.add("is-tearing");
    const drop = () => current.isConnected && current.remove();
    current.addEventListener("animationend", drop, { once: true });
    setTimeout(drop, 1200); // fallback if animationend never fires (e.g. tab hidden)
  }

  /* Copy leaves with the old bear and re-enters, line by line, with the new one. */
  let syncTimer = null;
  function syncCopy() {
    const copy = $(".bx-copy");
    if (reduceMotion.matches) {
      renderHeroText();
      return;
    }
    clearTimeout(syncTimer);
    copy.classList.remove("is-in");
    copy.classList.add("is-out");
    syncTimer = setTimeout(() => {
      renderHeroText();
      copy.classList.remove("is-out");
      void copy.offsetWidth;
      copy.classList.add("is-in");
    }, 170);
  }

  function renderHero() {
    renderHeroTabs();
    renderHeroText();
    placeFloor();
    turnCalendar(heroByKey(state.heroKey).date);
  }

  function selectHero(key, focus) {
    if (key === state.heroKey || !heroByKey(key)) return;
    state.heroKey = key;
    $("#hero").dataset.bear = key;
    placeFloor();
    updateTabs();
    turnCalendar(heroByKey(key).date);
    syncCopy();
    if (focus) $(`#heroTab-${key}`).focus();
  }

  function stepHero(dir) {
    const n = HERO.lineup.length;
    const i = heroIndex(state.heroKey);
    selectHero(HERO.lineup[(i + dir + n) % n].key);
  }

  function initHero() {
    const tabs = $("#heroTabs");
    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".bx-tab");
      if (btn) selectHero(btn.dataset.heroKey);
    });
    tabs.addEventListener("keydown", (e) => {
      const keys = HERO.lineup.map((h) => h.key);
      const i = keys.indexOf(state.heroKey);
      const step = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: keys.length - 1 - i }[e.key];
      if (step === undefined) return;
      e.preventDefault();
      selectHero(keys[(i + step + keys.length) % keys.length], true);
    });

    /* Physics on the floor: press squashes the lead from its base, release springs back,
       a quick tap hops; tapping a neighbour brings it forward; a sideways swipe steps. */
    const area = $("#heroArea");
    let down = null;
    area.addEventListener("pointerdown", (e) => {
      const squash = e.target.closest(".bx-squash");
      down = { x: e.clientX, y: e.clientY, t: performance.now(), squash, moved: false };
      if (squash && squash.closest('[data-place="lead"]') && !reduceMotion.matches) {
        squash.classList.remove("is-boing");
        squash.classList.add("is-pressed");
      }
    });
    area.addEventListener("pointermove", (e) => {
      if (!down) return;
      if (Math.abs(e.clientX - down.x) > 12) {
        down.moved = true;
        if (down.squash) down.squash.classList.remove("is-pressed");
      }
    });
    const release = (e) => {
      if (!down) return;
      const d = down;
      down = null;
      const dx = e.clientX - d.x;
      if (d.squash) d.squash.classList.remove("is-pressed");
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
        stepHero(dx < 0 ? 1 : -1);
        return;
      }
      if (d.moved || !d.squash) return;
      const item = d.squash.closest(".bx-floor-item");
      if (item.dataset.place === "side") {
        selectHero(item.dataset.key);
      } else if (item.dataset.place === "lead" && performance.now() - d.t < 220 && !reduceMotion.matches) {
        d.squash.classList.remove("is-boing");
        void d.squash.offsetWidth;
        d.squash.classList.add("is-boing");
      }
    };
    area.addEventListener("pointerup", release);
    area.addEventListener("pointercancel", () => {
      if (down && down.squash) down.squash.classList.remove("is-pressed");
      down = null;
    });
    area.addEventListener("animationend", (e) => {
      if (e.target.classList.contains("is-boing")) e.target.classList.remove("is-boing");
    });

    $("#heroMeetBtn").addEventListener("click", () => {
      const bear = DATA.bears.find((b) => b.id === heroByKey(state.heroKey).bearId);
      if (bear) openDetailModal(bear);
    });
    $("#heroCustomBtn").addEventListener("click", () => customiseBear(state.heroKey));
  }

  function customiseBear(key) {
    const h = heroByKey(key);
    if (h && DATA.oemOptions.s1.some((o) => o.id === h.oemS1)) {
      state.oem.s1 = h.oemS1;
      renderOemConfigurator();
      const picked = $(`#oemS1 [data-oem-id="${h.oemS1}"]`);
      if (picked) picked.classList.add("is-picked");
    }
    const oem = document.getElementById("oem");
    if (oem) oem.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
  }

  /* ========================================================================
     01b. SEASONAL BAND — the season's bear, full colour, countdown to birthday
     ======================================================================== */
  function seasonDays() {
    const h = heroByKey(SEASON.bear);
    const [mm, dd] = h.date.split(".").map(Number);
    const day = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
    const bday = new Date(TODAY.getFullYear(), mm - 1, dd);
    return Math.round((bday - day) / 86400000); // negative once the birthday has passed this season
  }

  function renderSeason() {
    const band = $("#season");
    if (!band) return;
    const h = heroByKey(SEASON.bear);
    const n = heroName(h);
    const zh = state.lang === "zh";
    const days = seasonDays();
    band.dataset.bear = h.key;
    const range = `${SEASON.from.replace("-", ".")} – ${SEASON.to.replace("-", ".")}`;
    $("#seasonMeta").textContent = `${range} · ${zh ? SEASON.zh : SEASON.en}`;
    $("#seasonTitle").textContent = zh ? `${n} 的季节` : `${n}'s season`;
    $("#seasonDrift").textContent = `${n} · `.repeat(10);
    const daysEl = $("#seasonDays");
    const label = $("#seasonCountLabel");
    if (days > 0) {
      daysEl.dataset.target = String(days);
      if (!band.classList.contains("is-counted")) daysEl.textContent = reduceMotion.matches ? String(days) : "0";
      else daysEl.textContent = String(days);
      label.textContent = zh ? `天后，${n} 过生日（${h.date}）` : `days until ${n}'s birthday (${h.date})`;
      daysEl.hidden = false;
    } else {
      daysEl.hidden = true;
      label.textContent =
        days === 0
          ? zh ? `今天是 ${n} 的生日。` : `Today is ${n}'s birthday.`
          : zh ? `${n} 刚过完生日（${h.date}）。` : `${n} just had a birthday (${h.date}).`;
    }
    $("#seasonCustomBtn").innerHTML = `${zh ? `做一款 ${n} 季节礼盒` : `Build a ${n} seasonal gift`} <span class="bx-arrow" aria-hidden="true">→</span>`;
    $("#seasonMeetBtn").textContent = zh ? `认识 ${n}` : `Meet ${n}`;
    const img = $("#seasonImg");
    img.src = h.img;
    img.width = h.w;
    img.height = h.h;
  }

  function countUp(el, to) {
    if (reduceMotion.matches) {
      el.textContent = String(to);
      return;
    }
    const t0 = performance.now();
    const dur = 1100;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(to * e));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function initSeason() {
    const band = $("#season");
    if (!band) return;
    $("#seasonCustomBtn").addEventListener("click", () => customiseBear(SEASON.bear));
    $("#seasonMeetBtn").addEventListener("click", () => {
      const bear = DATA.bears.find((b) => b.id === heroByKey(SEASON.bear).bearId);
      if (bear) openDetailModal(bear);
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          band.classList.add("is-counted");
          const el = $("#seasonDays");
          if (el.dataset.target && !el.hidden) countUp(el, Number(el.dataset.target));
          io.disconnect();
        });
      },
      { threshold: 0.35 }
    );
    io.observe(band);
  }

  /* ========================================================================
     01c. SCROLL ENGINE — one rAF loop, smoothed, for the band and the story
     ======================================================================== */
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const scrollers = [];
  let rafId = 0;
  function addScroller(update) {
    scrollers.push({ update, cur: null });
  }
  function frame() {
    rafId = 0;
    let moving = false;
    scrollers.forEach((sc) => {
      const target = sc.update.target();
      if (target === null) return;
      if (sc.cur === null || reduceMotion.matches) sc.cur = target;
      else sc.cur += (target - sc.cur) * 0.16;
      if (Math.abs(target - sc.cur) < 0.0004) sc.cur = target;
      else moving = true;
      sc.update.apply(sc.cur);
    });
    if (moving) rafId = requestAnimationFrame(frame);
  }
  function kick() {
    if (!rafId) rafId = requestAnimationFrame(frame);
  }

  function initBandScroll() {
    const band = $("#season");
    if (!band || reduceMotion.matches) return;
    addScroller({
      target() {
        const r = band.getBoundingClientRect();
        const vh = window.innerHeight;
        if (r.bottom < -vh || r.top > vh * 2) return null;
        return clamp01((vh - r.top) / (vh + r.height));
      },
      apply(v) {
        band.style.setProperty("--drift", `${(0.5 - v) * 24}%`);
        band.style.setProperty("--rise", `${(1 - easeOut(clamp01(v * 1.8))) * 16}%`);
      }
    });
  }

  /* ========================================================================
     04. THE BEIXIANG MARK — TAG TIERS + PINNED MATERIALS STORY
     ======================================================================== */
  function renderMaterials() {
    const chapters = $("#matChapters");
    const loupe = $("#matLoupe");
    const dots = $("#matDots");
    if (!chapters || !loupe) return;
    const zh = state.lang === "zh";
    const list = DATA.macroProofs;
    $("#materials").style.setProperty("--n", list.length);
    $("#matTotal").textContent = String(list.length).padStart(2, "0");
    chapters.innerHTML = list
      .map(
        (m, i) => `
        <article class="bx-mat-ch" data-i="${i}">
          <img src="${m.img}" alt="${zh ? m.titleZh : m.titleEn}" loading="lazy">
          <p class="bx-note">${m.num}</p>
          <h3>${zh ? m.titleZh : m.titleEn}</h3>
          <p>${zh ? m.descZh : m.descEn}</p>
        </article>`
      )
      .join("");
    loupe.innerHTML = list
      .map(
        (m, i) => `
        <div class="bx-mat-shot" data-i="${i}">
          <div class="bx-mat-lens"><img src="${m.img}" alt="" loading="lazy"></div>
          <span class="bx-mat-ring"></span>
          <span class="bx-mat-tag bx-note">${zh ? "工厂实拍" : "Factory photo"} · ${m.num}</span>
        </div>`
      )
      .join("");
    dots.innerHTML = list.map(() => "<li><i></i></li>").join("");
    if (materialsApply) materialsApply(materialsCur);
  }

  let materialsApply = null;
  let materialsCur = 0;
  function initMaterials() {
    const track = $("#materials");
    if (!track) return;
    if (reduceMotion.matches) {
      track.classList.add("is-static");
      return;
    }
    materialsApply = (p) => {
      materialsCur = p;
      const n = DATA.macroProofs.length;
      const seg = p * n;
      const w = 0.16; // photo crossfade width, in chapters
      const tw = 0.1; // text: half-window to fade out, then half-window to fade in
      const shots = $$("#matLoupe .bx-mat-shot");
      const chs = $$("#matChapters .bx-mat-ch");
      const dots = $$("#matDots li i");
      let shown = 0;
      for (let k = 0; k < n; k++) {
        const fin = k === 0 ? 1 : clamp01((seg - k + w / 2) / w);
        const fout = k === n - 1 ? 1 : clamp01((k + 1 - seg + w / 2) / w);
        const o = Math.min(fin, fout);
        const open = easeOut(clamp01((seg - k - 0.08) / 0.6)); // the loupe opens over most of a chapter
        const tin = k === 0 ? 1 : clamp01((seg - k) / tw);
        const tout = k === n - 1 ? 1 : clamp01((k + 1 - seg) / tw);
        const to = Math.min(tin, tout);
        if (shots[k]) {
          shots[k].style.setProperty("--o", o.toFixed(3));
          shots[k].style.setProperty("--r", `${(17 + open * 55).toFixed(2)}%`);
          shots[k].style.setProperty("--z", (1.5 - open * 0.5).toFixed(3));
          shots[k].style.setProperty("--ring", (1 - open).toFixed(3));
          shots[k].style.setProperty("--ring-inv", open.toFixed(3));
        }
        if (chs[k]) {
          chs[k].style.setProperty("--o", to.toFixed(3));
          const dir = seg < k + 0.5 ? 1 : -1;
          chs[k].style.setProperty("--y", `${((1 - to) * 1.25 * dir).toFixed(3)}rem`);
          chs[k].setAttribute("aria-hidden", to < 0.5 ? "true" : "false");
        }
        if (dots[k]) dots[k].style.setProperty("--f", clamp01(seg - k).toFixed(3));
        if (o > 0.5) shown = k;
      }
      $("#matIndex").textContent = String(shown + 1).padStart(2, "0");
    };
    addScroller({
      target() {
        const r = track.getBoundingClientRect();
        const vh = window.innerHeight;
        if (r.bottom < -vh || r.top > vh * 2) return null;
        const sticky = track.querySelector(".bx-mat-sticky").offsetHeight;
        const top = parseFloat(getComputedStyle(track.querySelector(".bx-mat-sticky")).top) || 0;
        const span = r.height - sticky;
        return clamp01((top - r.top) / span);
      },
      apply: (v) => materialsApply(v)
    });
  }

  /* ========================================================================
     02. BEAR IP UNIVERSE GALLERY
     ======================================================================== */
  function renderBearGrid() {
    const grid = $("#bearGrid");
    if (!grid) return;
    const list =
      state.universeCat === "all"
        ? DATA.bears
        : DATA.bears.filter((b) => b.cat === state.universeCat);

    grid.innerHTML = list
      .map((b) => {
        const name = state.lang === "zh" ? b.nameZh : b.nameEn;
        const fabric = state.lang === "zh" ? b.fabricZh : b.fabricEn;
        const series = state.lang === "zh" ? b.seriesZh : b.seriesEn;
        const bio = state.lang === "zh" ? b.bioZh : b.bioEn;
        const inBag = state.bag.some((i) => i.key === b.id);
        const addLbl = inBag
          ? state.lang === "zh"
            ? "✓ 已在选样单"
            : "✓ In Bag"
          : state.lang === "zh"
          ? "+ 选样"
          : "+ Sample";

        return `
          <article class="bear-card" data-bear-id="${b.id}" data-key="${keyForBearId(b.id)}">
            <div class="bear-card-media">
              <img src="${b.img}" alt="${name}">
              <div class="bear-card-badges">
                <span class="chip-glass">${fabric}</span>
                <span class="chip-born">BORN ${b.born}</span>
              </div>
            </div>
            <div class="bear-card-body">
              <span class="bear-card-series">${series} · ${b.sku}</span>
              <h3 class="bear-card-title">${name}</h3>
              <p class="bear-card-quote">${bio}</p>
              <div class="bear-card-foot">
                <span class="bear-card-meta">${b.defaultSize} · MOQ ${b.moq}</span>
                <button type="button" class="card-add-btn ${inBag ? "added" : ""}" data-quick-add="${b.id}">${addLbl}</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".bear-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        const quickBtn = e.target.closest("[data-quick-add]");
        const id = card.dataset.bearId;
        const bear = DATA.bears.find((x) => x.id === id);
        if (!bear) return;
        if (quickBtn) {
          e.stopPropagation();
          addBearToBag(bear, bear.defaultSize, bear.packs[0]);
        } else {
          openDetailModal(bear);
        }
      });
    });
  }

  /* ========================================================================
     03. TACTILE FABRIC & TEXTURE LAB
     ======================================================================== */
  function renderFabrics() {
    const tabs = $("#fabricTabs");
    const stage = $("#fabricStage");
    if (!tabs || !stage) return;

    tabs.innerHTML = DATA.fabrics
      .map((f) => {
        const active = f.id === state.fabricId ? "active" : "";
        return `
          <button type="button" class="fabric-tab ${active}" data-fabric-id="${f.id}" role="tab" aria-selected="${f.id === state.fabricId}">
            <span class="fabric-swatch-dot" style="background:${f.swatch};"></span>
            <div>
              <strong>${state.lang === "zh" ? f.nameZh : f.nameEn}</strong>
              <span>${state.lang === "zh" ? f.subZh : f.subEn}</span>
            </div>
          </button>
        `;
      })
      .join("");

    tabs.querySelectorAll(".fabric-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.fabricId === btn.dataset.fabricId) return;
        state.fabricId = btn.dataset.fabricId;
        renderFabrics();
        const st = $("#fabricStage");
        st.classList.remove("is-swapping");
        void st.offsetWidth;
        st.classList.add("is-swapping");
      });
    });

    const cur = DATA.fabrics.find((f) => f.id === state.fabricId) || DATA.fabrics[0];
    const tags = state.lang === "zh" ? cur.tagsZh : cur.tagsEn;

    stage.innerHTML = `
      <div class="fabric-visual-pair">
        <div class="fabric-photo-box"><img src="${cur.img1}" alt="${cur.nameEn}"></div>
      </div>
      <div>
        <span class="fabric-detail-kicker">${state.lang === "zh" ? cur.subZh : cur.subEn}</span>
        <h3 class="fabric-detail-title">${state.lang === "zh" ? cur.nameZh : cur.nameEn}</h3>
        <p class="fabric-detail-desc">${state.lang === "zh" ? cur.descZh : cur.descEn}</p>
        <div class="fabric-tags">
          ${tags.map((tg) => `<span class="fabric-tag">${tg}</span>`).join("")}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     04. THE BEIXIANG MARK — TAG TIERS & REAL MACRO PROOFS
     ======================================================================== */
  function renderCraftMark() {
    const tiers = $("#tagTiersMount");
    renderMaterials();
    if (tiers) {
      tiers.innerHTML = DATA.tagTiers
        .map(
          (item) => `
        <article class="tier-card">
          <div class="tier-badge-line">
            <i class="tier-ribbon-swatch" style="background:${item.swatchBg}"></i>
            <span>${state.lang === "zh" ? item.codeZh : item.codeEn}</span>
          </div>
          <h3>${state.lang === "zh" ? item.titleZh : item.titleEn}</h3>
          <p>${state.lang === "zh" ? item.descZh : item.descEn}</p>
        </article>
      `
        )
        .join("");
    }
  }

  /* ========================================================================
     05. REAL FACTORY MASS-PRODUCTION SHOWCASE
     ======================================================================== */
  function renderFactory() {
    const grid = $("#factoryGrid");
    const pillars = $("#factoryPillars");
    if (grid) {
      const items = DATA.factoryItems[state.factoryCat] || [];
      grid.innerHTML = items
        .map((item) => {
          const key = `fac-${item.sku}`;
          const inBag = state.bag.some((i) => i.key === key);
          const btnText = inBag
            ? state.lang === "zh"
              ? "✓ 已选样"
              : "✓ Added"
            : state.lang === "zh"
            ? "+ 现货选样"
            : "+ Sample";
          return `
            <article class="factory-card">
              <div class="factory-img-box">
                <img src="${item.img}" alt="${state.lang === "zh" ? item.zhName : item.enName}" loading="lazy">
                <span class="factory-sku-pill">${item.sku}</span>
              </div>
              <div class="factory-body">
                <h3>${state.lang === "zh" ? item.zhName : item.enName}</h3>
                <p>${state.lang === "zh" ? item.zhDesc : item.enDesc}</p>
                <div class="factory-foot">
                  <span>${item.size} · MOQ ${item.moq}</span>
                  <button type="button" class="card-add-btn ${inBag ? "added" : ""}" data-fac-sku="${item.sku}">${btnText}</button>
                </div>
              </div>
            </article>
          `;
        })
        .join("");

      grid.querySelectorAll("[data-fac-sku]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sku = btn.dataset.facSku;
          const item = (DATA.factoryItems[state.factoryCat] || []).find((x) => x.sku === sku);
          if (!item) return;
          addToBag({
            key: `fac-${item.sku}`,
            img: item.img,
            title: state.lang === "zh" ? item.zhName : item.enName,
            meta: `${item.sku} · ${item.size} · MOQ ${item.moq}`
          });
        });
      });
    }

    if (pillars) {
      pillars.innerHTML = DATA.factoryPillars
        .map(
          (p) => `
        <div class="pillar-card">
          <div class="pillar-idx">${p.idx}</div>
          <h4>${state.lang === "zh" ? p.zhTitle : p.enTitle}</h4>
          <p>${state.lang === "zh" ? p.zhDesc : p.enDesc}</p>
        </div>
      `
        )
        .join("");
    }
  }

  /* ========================================================================
     06. BESPOKE OEM / ODM CONFIGURATOR
     ======================================================================== */
  function renderOemConfigurator() {
    ["s1", "s2", "s3", "s4"].forEach((stepKey) => {
      const mount = $(`#oem${stepKey.toUpperCase()}`);
      if (!mount) return;
      mount.innerHTML = DATA.oemOptions[stepKey]
        .map((opt) => {
          const active = state.oem[stepKey] === opt.id ? "active" : "";
          return `
            <button type="button" class="oem-opt-btn ${active}" data-oem-step="${stepKey}" data-oem-id="${opt.id}">
              <strong>${state.lang === "zh" ? opt.zh : opt.en}</strong>
              <span>${state.lang === "zh" ? opt.subZh : opt.subEn}</span>
            </button>
          `;
        })
        .join("");

      mount.querySelectorAll(".oem-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.oem[btn.dataset.oemStep] = btn.dataset.oemId;
          renderOemConfigurator();
          const picked = $(`#oem${btn.dataset.oemStep.toUpperCase()} [data-oem-id="${btn.dataset.oemId}"]`);
          if (picked) picked.classList.add("is-picked");
        });
      });
    });

    updateOemDossier();
  }

  function updateOemDossier() {
    const pick = (k) => DATA.oemOptions[k].find((o) => o.id === state.oem[k]) || DATA.oemOptions[k][0];
    const o1 = pick("s1");
    const o2 = pick("s2");
    const o3 = pick("s3");
    const o4 = pick("s4");

    const thumb = $("#dossierThumb");
    if (thumb && o1.thumb) thumb.src = o1.thumb;

    const leadTitle = $("#dossierLeadTitle");
    const leadSub = $("#dossierLeadSub");
    if (leadTitle) {
      leadTitle.textContent =
        state.lang === "zh" ? "预计头版周期：5–7 工作日" : "Prototype Lead Time: 5–7 Working Days";
    }
    if (leadSub) {
      leadSub.textContent =
        state.lang === "zh"
          ? "含 3D 纸样拆片、毛料色卡确认与 1 次免费细节微调"
          : "Includes 3D pattern drafting, fur swatch sign-off & 1 complimentary revision";
    }

    $("#oemQtyVal").textContent = `${Number(state.oem.qty).toLocaleString()} PCS`;

    const rows =
      state.lang === "zh"
        ? [
            ["廓形方向", o1.zh],
            ["毛料与内胆", o2.zh],
            ["娃衣与包装", o3.zh],
            ["品牌印记", o4.zh],
            ["意向排产", `${Number(state.oem.qty).toLocaleString()} PCS`]
          ]
        : [
            ["Silhouette", o1.en],
            ["Fur & Core", o2.en],
            ["Apparel / Pack", o3.en],
            ["Brand Mark", o4.en],
            ["Target Run", `${Number(state.oem.qty).toLocaleString()} PCS`]
          ];

    $("#dossierSpecList").innerHTML = rows
      .map(([k, v]) => `<li><span>${k}</span><strong>${v}</strong></li>`)
      .join("");
  }

  /* ========================================================================
     CHARACTER DETAIL MODAL (PDP)
     ======================================================================== */
  function openDetailModal(bear) {
    state.activeModalBear = bear;
    state.modalSize = bear.sizes[1] || bear.sizes[0];
    state.modalPack = bear.packs[0];

    $("#detailImg").src = bear.img;
    $("#detailImg").alt = state.lang === "zh" ? bear.nameZh : bear.nameEn;
    $("#detailEditionBadge").textContent = state.lang === "zh" ? bear.editionZh : bear.editionEn;
    $("#detailSkuCode").textContent = bear.sku;
    $("#detailBorn").textContent = `BORN ${bear.born}`;
    $("#detailSeries").textContent = state.lang === "zh" ? bear.seriesZh : bear.seriesEn;
    $("#detailName").textContent = state.lang === "zh" ? bear.nameZh : bear.nameEn;
    $("#detailQuote").textContent = state.lang === "zh" ? bear.bioZh : bear.bioEn;
    $("#detailCraftText").textContent = state.lang === "zh" ? bear.craftZh : bear.craftEn;

    const specs =
      state.lang === "zh"
        ? [
            ["主面料", bear.fabricZh],
            ["参考起订量", bear.moq],
            ["推荐尺码", bear.defaultSize],
            ["打版周期", "5–7 个工作日"]
          ]
        : [
            ["Primary Fabric", bear.fabricEn],
            ["Reference MOQ", bear.moq],
            ["Flagship Scale", bear.defaultSize],
            ["Prototype Lead", "5–7 Working Days"]
          ];

    $("#detailSpecsGrid").innerHTML = specs
      .map(([l, v]) => `<div class="spec-mini"><span>${l}</span><strong>${v}</strong></div>`)
      .join("");

    renderModalChips();
    $("#detailBackdrop").classList.add("open");
    $("#detailBackdrop").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function renderModalChips() {
    const bear = state.activeModalBear;
    if (!bear) return;
    $("#detailSizeChips").innerHTML = bear.sizes
      .map(
        (s) =>
          `<button type="button" class="pick-chip ${state.modalSize === s ? "active" : ""}" data-msize="${s}">${s}</button>`
      )
      .join("");
    $("#detailPackChips").innerHTML = bear.packs
      .map(
        (p) =>
          `<button type="button" class="pick-chip ${state.modalPack === p ? "active" : ""}" data-mpack="${p}">${p}</button>`
      )
      .join("");

    $$("#detailSizeChips .pick-chip").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.modalSize = btn.dataset.msize;
        renderModalChips();
      })
    );
    $$("#detailPackChips .pick-chip").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.modalPack = btn.dataset.mpack;
        renderModalChips();
      })
    );
  }

  function closeDetailModal() {
    $("#detailBackdrop").classList.remove("open");
    $("#detailBackdrop").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ========================================================================
     SAMPLE BAG & RFQ ENGINE
     ======================================================================== */
  function addBearToBag(bear, size, pack) {
    addToBag({
      key: bear.id,
      img: bear.img,
      title: state.lang === "zh" ? bear.nameZh : bear.nameEn,
      meta: `${bear.sku} · ${size} · ${pack} · MOQ ${bear.moq}`
    });
  }

  function addToBag(item) {
    const idx = state.bag.findIndex((x) => x.key === item.key);
    if (idx >= 0) {
      state.bag[idx] = item;
      showToast(state.lang === "zh" ? `已更新选样项：${item.title}` : `Updated in bag: ${item.title}`);
    } else {
      state.bag.push(item);
      showToast(state.lang === "zh" ? `已加入选样单：${item.title}` : `Added to Sample Bag: ${item.title}`);
    }
    persistBag();
    renderBag();
    renderBearGrid();
    renderFactory();
  }

  function renderBag() {
    const countEl = $("#bagCount");
    const grew = state.bag.length > Number(countEl.textContent || 0);
    countEl.textContent = String(state.bag.length);
    if (grew && !reduceMotion.matches) {
      countEl.classList.remove("is-bump");
      void countEl.offsetWidth;
      countEl.classList.add("is-bump");
    }
    const list = $("#bagList");
    if (!list) return;

    if (!state.bag.length) {
      list.innerHTML = `<div class="bag-empty">${
        state.lang === "zh"
          ? "选样单目前为空。<br>点击任意熊族 IP、工厂实拍或定制核定单的「+ 加入选样」，即可一键汇总生成标准打版与询盘清单。"
          : "Your sample bag is empty.<br>Click [+ Sample] on any Bear IP, factory line, or custom brief to compile your official RFQ sheet."
      }</div>`;
      return;
    }

    list.innerHTML = state.bag
      .map(
        (item, idx) => `
      <div class="bag-item">
        <img src="${item.img}" alt="${item.title}">
        <div class="bag-item-info">
          <strong>${item.title}</strong>
          <span>${item.meta}</span>
        </div>
        <button type="button" class="bag-remove" data-remove-idx="${idx}" aria-label="Remove">✕</button>
      </div>
    `
      )
      .join("");

    list.querySelectorAll(".bag-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bag.splice(Number(btn.dataset.removeIdx), 1);
        persistBag();
        renderBag();
        renderBearGrid();
        renderFactory();
      });
    });
  }

  function buildRfqText() {
    const contact = ($("#buyerContact") && $("#buyerContact").value.trim()) || (state.lang === "zh" ? "（待补充联系信息）" : "(Contact TBD)");
    const lines = [
      "==========================================",
      "BEIXIANG® ATELIER · OFFICIAL SAMPLE & OEM RFQ",
      "河北贝翔玩具科技有限公司 | Hebei Beixiang Toy Technology Co., Ltd.",
      "==========================================",
      `Date: ${new Date().toISOString().slice(0, 10)}`,
      `Buyer Contact: ${contact}`,
      "",
      `Selected Items (${state.bag.length}):`
    ];
    if (!state.bag.length) {
      lines.push("  - General OEM/ODM Catalog & Quotation Request");
    } else {
      state.bag.forEach((item, i) => {
        lines.push(`  ${i + 1}. ${item.title}`);
        lines.push(`     Spec: ${item.meta}`);
      });
    }
    lines.push("");
    lines.push("Factory: No. 1 Yonggu Rd, Neiqiu Industrial Park, Xingtai, Hebei");
    lines.push(`Email: ${DATA.company.email}`);
    return lines.join("\n");
  }

  function openBag() {
    $("#bagBackdrop").classList.add("open");
    $("#bagDrawer").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeBag() {
    $("#bagBackdrop").classList.remove("open");
    $("#bagDrawer").classList.remove("open");
    document.body.style.overflow = "";
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(state.lang === "zh" ? "询盘清单已复制，可直接发微信/邮件" : "RFQ copied to clipboard"),
        () => showToast(state.lang === "zh" ? "请手动复制弹窗内文本" : "Please copy text from dialog")
      );
    }
  }

  /* ========================================================================
     SCROLL CHOREOGRAPHY (PROGRESS, ACTIVE NAV, PARALLAX, REVEAL)
     ======================================================================== */
  function initScrollEffects() {
    const header = $("#siteHeader");
    const navItems = $$(".bx-nav a[data-section]");
    // Craft mark belongs to the "Fabrics & Craft" nav item.
    const navFor = { universe: "universe", fabrics: "fabrics", "craft-mark": "fabrics", factory: "factory", oem: "oem" };
    const sections = ["hero", "universe", "fabrics", "craft-mark", "factory", "oem"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      let activeId = "hero";
      for (const sec of sections) {
        if (y + 180 >= sec.offsetTop) activeId = sec.id;
      }
      navItems.forEach((a) => {
        if (a.dataset.section === navFor[activeId]) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      // Any visibility, measured 10% above the fold: tall blocks (the OEM configurator on
      // mobile) never reach a percentage threshold.
      { threshold: 0, rootMargin: "0px 0px -10% 0px" }
    );

    $$(".reveal-up").forEach((el) => io.observe(el));

    // Safety fallback so fast anchor jumps or tall viewports never leave blocks hidden
    setTimeout(() => {
      $$(".reveal-up").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          el.classList.add("is-visible");
        }
      });
    }, 350);
  }

  function initMobileMenu() {
    const btn = $("#menuBtn");
    const menu = $("#mobileMenu");
    if (!btn || !menu) return;
    const setOpen = (open) => {
      btn.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
    };
    btn.addEventListener("click", () => setOpen(menu.hidden));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ========================================================================
     EVENT BINDINGS & BOOTSTRAP
     ======================================================================== */
  function bindEvents() {
    $("#langToggle").addEventListener("click", () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      renderAll();
    });

    $$("#universeFilters .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.universeCat = btn.dataset.cat;
        $$("#universeFilters .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderBearGrid();
      });
    });

    $$("#factorySwitcher .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.factoryCat = btn.dataset.fcat;
        $$("#factorySwitcher .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderFactory();
      });
    });

    $("#oemQtyRange").addEventListener("input", (e) => {
      state.oem.qty = Number(e.target.value);
      updateOemDossier();
    });

    $("#oemAddBtn").addEventListener("click", () => {
      const pick = (k) => DATA.oemOptions[k].find((o) => o.id === state.oem[k]) || DATA.oemOptions[k][0];
      const o1 = pick("s1");
      const o2 = pick("s2");
      const o3 = pick("s3");
      const o4 = pick("s4");
      addToBag({
        key: "oem-custom-brief",
        img: o1.thumb || "assets/studio/s1-suitcase-bear.jpg",
        title: state.lang === "zh" ? `定制打版方案 · ${o1.zh}` : `Custom OEM Brief · ${o1.en}`,
        meta:
          state.lang === "zh"
            ? `${o2.zh} / ${o3.zh} / ${o4.zh} / ${Number(state.oem.qty).toLocaleString()} PCS`
            : `${o2.en} / ${o3.en} / ${o4.en} / ${Number(state.oem.qty).toLocaleString()} PCS`
      });
      openBag();
    });

    $("#detailAddBtn").addEventListener("click", () => {
      if (state.activeModalBear) {
        addBearToBag(state.activeModalBear, state.modalSize, state.modalPack);
        closeDetailModal();
        openBag();
      }
    });

    $("#closeDetailBtn").addEventListener("click", closeDetailModal);
    $("#detailBackdrop").addEventListener("click", (e) => {
      if (e.target === $("#detailBackdrop")) closeDetailModal();
    });

    $("#openBagBtn").addEventListener("click", openBag);
    $("#closeBagBtn").addEventListener("click", closeBag);
    $("#bagBackdrop").addEventListener("click", closeBag);

    $("#copyRfqBtn").addEventListener("click", () => copyText(buildRfqText()));

    $("#previewRfqBtn").addEventListener("click", () => {
      const text = buildRfqText();
      $("#rfqPre").textContent = text;
      const subject = encodeURIComponent("Beixiang Atelier — Sample & OEM Prototyping Inquiry");
      const body = encodeURIComponent(text);
      $("#rfqMailLink").href = `mailto:${DATA.company.email}?subject=${subject}&body=${body}`;
      $("#rfqBackdrop").classList.add("open");
      $("#rfqBackdrop").setAttribute("aria-hidden", "false");
    });

    $("#rfqCopyModalBtn").addEventListener("click", () => copyText($("#rfqPre").textContent));
    const closeRfq = () => {
      $("#rfqBackdrop").classList.remove("open");
      $("#rfqBackdrop").setAttribute("aria-hidden", "true");
    };
    $("#closeRfqBtn").addEventListener("click", closeRfq);
    $("#rfqBackdrop").addEventListener("click", (e) => {
      if (e.target === $("#rfqBackdrop")) closeRfq();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDetailModal();
        closeBag();
        closeRfq();
      }
    });
  }

  function renderAll() {
    applyI18n();
    renderHero();
    renderSeason();
    renderBearGrid();
    renderFabrics();
    renderCraftMark();
    renderFactory();
    renderOemConfigurator();
    renderBag();
  }

  renderAll();
  initHero();
  initSeason();
  initBandScroll();
  initMaterials();
  ["#bearGrid", "#factoryGrid", "#factoryPillars", "#tagTiersMount"].forEach((sel) => {
    const el = $(sel);
    if (el) el.classList.add("bx-stagger", "reveal-up");
  });
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick);
  kick();
  bindEvents();
  initScrollEffects();
  initMobileMenu();
})();
