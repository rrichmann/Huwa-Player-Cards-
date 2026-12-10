(() => {
  const players = Array.isArray(window.HUWA_PLAYERS) ? window.HUWA_PLAYERS : [];
  const team = window.HUWA_TEAM || {};

  const deck = document.getElementById("deck");
  const chips = document.getElementById("chips");
  const search = document.getElementById("search");
  const sort = document.getElementById("sort");
  const empty = document.getElementById("empty");
  const emptyTitle = document.getElementById("empty-title");
  const emptyBody = document.getElementById("empty-body");
  const reset = document.getElementById("reset");

  // Palettes for the generated portraits: [background, shape, accent].
  const PALETTES = [
    ["#e4572e", "#f3d9b1", "#1f2a24"],
    ["#2f5d50", "#e9c46a", "#f3ead8"],
    ["#d9a441", "#1f2a24", "#e4572e"],
    ["#33415c", "#e4572e", "#f3ead8"],
    ["#8c3b2f", "#f3d9b1", "#2f5d50"],
    ["#5b7553", "#f3ead8", "#d9a441"],
  ];

  const state = { position: "All", query: "", sort: "number" };

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const hash = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  const initials = (name) =>
    name
      .split(/[\s-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

  const overall = (p) => {
    const values = (p.stats || []).map((s) => Number(s.value)).filter((v) => !Number.isNaN(v));
    if (!values.length) return null;
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  };

  const portrait = (p) => {
    if (p.photo) {
      return `<img class="portrait__photo" src="${esc(p.photo)}" alt="" loading="lazy" />`;
    }
    const h = hash(p.name);
    const [bg, shape, accent] = PALETTES[h % PALETTES.length];
    const variant = (h >> 4) % 3;
    const angle = (h >> 8) % 60 - 30;
    let art;
    if (variant === 0) {
      art = `<g transform="rotate(${angle} 100 100)">${[0, 1, 2, 3, 4, 5]
        .map((i) => `<rect x="-40" y="${i * 44 - 30}" width="280" height="18" fill="${shape}" opacity="${0.35 + i * 0.1}"/>`)
        .join("")}</g><circle cx="150" cy="52" r="26" fill="${accent}"/>`;
    } else if (variant === 1) {
      art = `<circle cx="${60 + (h % 80)}" cy="120" r="92" fill="${shape}" opacity="0.9"/>
             <circle cx="${60 + (h % 80)}" cy="120" r="56" fill="none" stroke="${accent}" stroke-width="10"/>
             <rect x="0" y="168" width="200" height="40" fill="${accent}" opacity="0.85"/>`;
    } else {
      art = `<g transform="rotate(${angle} 100 100)"><polygon points="100,-10 230,200 -30,200" fill="${shape}" opacity="0.88"/>
             <polygon points="100,60 170,200 30,200" fill="${accent}"/></g>`;
    }
    return `<svg class="portrait__art" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="200" fill="${bg}"/>${art}
      <text x="18" y="186" class="portrait__initials" fill="${bg === "#d9a441" ? "#1f2a24" : "#f3ead8"}">${esc(initials(p.name))}</text>
    </svg>`;
  };

  const card = (p, index) => {
    const ovr = overall(p);
    const tilt = ((hash(p.name) % 7) - 3) * 0.6;
    const stats = (p.stats || [])
      .map(
        (s) => `<li class="stat">
          <span class="stat__label">${esc(s.label)}</span>
          <span class="stat__bar"><span style="--v:${Math.max(0, Math.min(99, Number(s.value) || 0))}"></span></span>
          <span class="stat__value">${esc(s.value)}</span>
        </li>`
      )
      .join("");
    const facts = [
      ["Country", p.nationality],
      ["Height", p.height],
      ["Foot", p.foot],
    ]
      .filter(([, v]) => v)
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)
      .join("");

    return `<li class="slot" style="--tilt:${tilt}deg; --delay:${index * 70}ms">
      <div class="card" role="button" tabindex="0" aria-pressed="false" aria-label="${esc(p.name)}, ${esc(p.position || "player")}. Turn card over">
        <span class="card__inner">
          <span class="face face--front">
            <span class="face__top">
              <span class="face__number">${esc(p.number ?? "")}</span>
              ${ovr !== null ? `<span class="face__ovr"><b>${ovr}</b><small>OVR</small></span>` : ""}
            </span>
            <span class="portrait">${portrait(p)}</span>
            <span class="face__name">${esc(p.name)}</span>
            <span class="face__meta">
              <span>${esc(p.position || "")}</span>
              <span>${esc(team.name || "")}</span>
            </span>
          </span>
          <span class="face face--back">
            <span class="back__head">
              <span class="back__number">${esc(p.number ?? "")}</span>
              <span class="back__name">${esc(p.name)}</span>
            </span>
            ${stats ? `<ul class="stats">${stats}</ul>` : ""}
            ${facts ? `<dl class="facts">${facts}</dl>` : ""}
            ${p.bio ? `<span class="bio">${esc(p.bio)}</span>` : ""}
          </span>
        </span>
      </div>
    </li>`;
  };

  const positions = ["All", ...new Set(players.map((p) => p.position).filter(Boolean))];

  const renderChips = () => {
    chips.innerHTML = positions
      .map((pos) => {
        const count = pos === "All" ? players.length : players.filter((p) => p.position === pos).length;
        const active = state.position === pos;
        return `<button type="button" class="chip" data-position="${esc(pos)}" aria-pressed="${active}">
          ${esc(pos)}<span>${count}</span></button>`;
      })
      .join("");
  };

  const visiblePlayers = () => {
    const q = state.query.trim().toLowerCase();
    const list = players.filter((p) => {
      if (state.position !== "All" && p.position !== state.position) return false;
      if (!q) return true;
      return [p.name, p.nationality, p.position, p.number].some((v) => String(v ?? "").toLowerCase().includes(q));
    });
    const sorters = {
      number: (a, b) => (a.number ?? 999) - (b.number ?? 999),
      overall: (a, b) => (overall(b) ?? -1) - (overall(a) ?? -1),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return list.sort(sorters[state.sort]);
  };

  const render = () => {
    const list = visiblePlayers();
    deck.innerHTML = list.map(card).join("");
    const none = list.length === 0;
    empty.hidden = !none;
    if (none && players.length === 0) {
      emptyTitle.textContent = "The deck is empty";
      emptyBody.innerHTML = "Add players to <code>players.js</code> and they appear here as cards.";
      reset.hidden = true;
    }
  };

  // Wire up interactions.
  chips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    state.position = btn.dataset.position;
    renderChips();
    render();
  });

  search.addEventListener("input", () => {
    state.query = search.value;
    render();
  });

  sort.addEventListener("change", () => {
    state.sort = sort.value;
    render();
  });

  reset.addEventListener("click", () => {
    state.position = "All";
    state.query = "";
    search.value = "";
    renderChips();
    render();
  });

  const flip = (btn) => btn.setAttribute("aria-pressed", String(btn.getAttribute("aria-pressed") !== "true"));

  deck.addEventListener("click", (e) => {
    const btn = e.target.closest(".card");
    if (btn) flip(btn);
  });

  deck.addEventListener("keydown", (e) => {
    const btn = e.target.closest(".card");
    if (!btn || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    flip(btn);
  });

  // Header details.
  document.getElementById("team-name").textContent = team.name || "Huwa";
  document.getElementById("season").textContent = team.season ? `Season ${team.season}` : "Squad";
  document.getElementById("squad-count").textContent = players.length;

  renderChips();
  render();
})();
