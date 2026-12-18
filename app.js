// K-Beauty 完整版互動邏輯
const $ = (s) => document.querySelector(s);
const money = (n) => "NT$" + n.toLocaleString("zh-TW");
let PRODUCTS = []; // 由 products.json 載入（可由後台 admin.html 編輯）
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let state = { cat: "全部", q: "", sort: "hot", maxPrice: 900 };
let favorites = JSON.parse(localStorage.getItem("kbeauty-favs") || "[]");
let cart = JSON.parse(localStorage.getItem("kbeauty-cart") || "{}"); // {id: qty}
const save = () => {
  localStorage.setItem("kbeauty-favs", JSON.stringify(favorites));
  localStorage.setItem("kbeauty-cart", JSON.stringify(cart));
};
let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2200);
}
// 商品視覺：真實照片（Pexels 免費圖庫，經 K-Beauty 品牌化處理，見 images/SOURCES.md）
const visual = (p, cls = "card-visual") =>
  `<div class="${cls}">
     <img src="${esc(p.image || "")}" alt="${esc(p.name)} 商品照片" loading="lazy" onerror="this.classList.add('img-missing')">
     ${p.hot && cls === "card-visual" ? '<span class="hot-badge">人氣</span>' : ""}
     ${cls === "card-visual" ? `<button class="fav-btn" data-fav="${p.id}" aria-label="${favorites.includes(p.id) ? "取消收藏" : "收藏"} ${esc(p.name)}" aria-pressed="${favorites.includes(p.id)}">${favorites.includes(p.id) ? "❤️" : "🤍"}</button>` : ""}
   </div>`;
const stars = (r) => "★".repeat(Math.round(r)) + ` ${r.toFixed(1)}`;

function renderChips() {
  $("#categoryChips").innerHTML = CATEGORIES.map((c) =>
    `<button class="chip ${state.cat === c ? "active" : ""}" data-cat="${c}" aria-pressed="${state.cat === c}">${c}</button>`).join("");
  $("#footerCats").innerHTML = CATEGORIES.slice(1).map((c) => `<a href="#products" data-footcat="${c}">${c}</a>`).join("");
}
function filtered() {
  let list = PRODUCTS.filter((p) =>
    (state.cat === "全部" || p.cat === state.cat) &&
    p.price <= state.maxPrice &&
    (p.name + p.cat + p.brand + (p.tags||[]).join(" ")).toLowerCase().includes(state.q.toLowerCase()));
  if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (state.sort === "rating") list.sort((a, b) => b.rating - a.rating);
  else list.sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0) || b.reviews - a.reviews);
  return list;
}
function renderProducts() {
  const list = filtered();
  $("#resultCount").textContent = `共 ${list.length} 件商品` + (state.cat !== "全部" ? `（分類：${state.cat}）` : "");
  $("#productEmpty").hidden = list.length > 0;
  $("#productGrid").innerHTML = list.map((p) => `
    <article class="card">${visual(p)}
      <div class="card-body">
        <span class="card-cat">${esc(p.cat)} · ${esc(p.brand)}</span><h3>${esc(p.name)}</h3>
        <p class="feature">${esc(p.feature)}</p>
        <div class="tag-row">${(p.tags||[]).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="card-meta"><span class="price">${money(p.price)}</span><span class="rating" aria-label="評分 ${p.rating} 分，共 ${p.reviews} 則評價">${stars(p.rating)} (${p.reviews})</span></div>
        <div class="card-actions">
          <button class="btn btn-ghost" data-detail="${p.id}">看詳情</button>
          <button class="btn btn-primary" data-add="${p.id}">加入清單</button>
        </div>
      </div></article>`).join("");
}
function renderLists() {
  $("#favCount").textContent = favorites.length ? `（${favorites.length} 件）` : "";
  $("#favEmpty").hidden = favorites.length > 0;
  $("#favList").innerHTML = favorites.map((id) => { const p = byId(id); return p ?
    `<li><span class="grow"><strong>${esc(p.name)}</strong><br><small>${esc(p.cat)} · ${money(p.price)}</small></span>
     <button data-add="${p.id}">加入購物車</button><button data-fav="${p.id}" aria-label="移除收藏 ${esc(p.name)}">移除</button></li>` : ""; }).join("");
  const ids = Object.keys(cart).map(Number).filter((id) => byId(id) && cart[id] > 0);
  $("#cartEmpty").hidden = ids.length > 0;
  let total = 0, count = 0;
  $("#cartList").innerHTML = ids.map((id) => { const p = byId(id); total += p.price * cart[id]; count += cart[id]; return `
    <li><span class="grow"><strong>${esc(p.name)}</strong><br><small>${money(p.price)} × ${cart[id]} = ${money(p.price * cart[id])}</small></span>
    <button class="qty-btn" data-dec="${id}" aria-label="減少 ${esc(p.name)} 數量">−</button>
    <button class="qty-btn" data-inc="${id}" aria-label="增加 ${esc(p.name)} 數量">＋</button>
    <button data-remove="${id}" aria-label="移除 ${esc(p.name)}">移除</button></li>`; }).join("");
  $("#cartTotal").textContent = money(total);
  $("#cartBadge").textContent = count;
  const budget = Math.max(0, Number($("#budgetInput").value) || 0);
  const pct = budget ? Math.min(100, (total / budget) * 100) : 0;
  const fill = $("#budgetFill"); fill.style.width = pct + "%"; fill.classList.toggle("over", total > budget && budget > 0);
  $("#budgetMsg").textContent = !ids.length ? "" :
    total > budget ? `⚠️ 已超出預算 ${money(total - budget)}，可以考慮移除或減少數量。`
    : `✅ 在預算內，還剩 ${money(budget - total)} 可以運用。`;
  save();
}
function openModal(p) {
  $("#modalBody").innerHTML = `${visual(p, "modal-visual")}
    <span class="card-cat">${esc(p.cat)} · ${esc(p.brand)}</span>
    <h2 id="modalTitle">${esc(p.name)}</h2>
    <p class="rating">${stars(p.rating)}（${p.reviews} 則評價）</p>
    <p>${esc(p.feature)}</p>
    <div class="tag-row">${(p.tags||[]).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
    <p><strong>選購／使用提醒：</strong>${esc(p.tip)}</p>
    <p class="price">${money(p.price)} <small style="color:var(--muted);font-size:.8rem">展示參考價</small></p>
    <div class="card-actions">
      <button class="btn btn-ghost" data-fav="${p.id}">${favorites.includes(p.id) ? "❤️ 已收藏" : "🤍 加入收藏"}</button>
      <button class="btn btn-primary" data-add="${p.id}">加入購物車</button>
    </div>`;
  $("#modalBackdrop").hidden = false; $("#modalClose").focus();
}
function closeModal() { $("#modalBackdrop").hidden = true; }

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-fav],[data-add],[data-detail],[data-cat],[data-footcat],[data-inc],[data-dec],[data-remove],[data-kw]");
  if (!t) return;
  if (t.dataset.cat) { state.cat = t.dataset.cat; renderChips(); renderProducts(); }
  if (t.dataset.footcat) { state.cat = t.dataset.footcat; renderChips(); renderProducts(); }
  if (t.dataset.kw) { state.q = t.dataset.kw; $("#searchInput").value = state.q; renderProducts(); document.querySelector("#products").scrollIntoView({ behavior: "smooth" }); }
  if (t.dataset.fav) {
    const id = Number(t.dataset.fav);
    favorites = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
    toast(favorites.includes(id) ? "已加入收藏 ❤️" : "已取消收藏");
    renderProducts(); renderLists();
    if (!$("#modalBackdrop").hidden) openModal(byId(id));
  }
  if (t.dataset.add) { const id = Number(t.dataset.add); cart[id] = (cart[id] || 0) + 1; renderLists(); toast(`已加入購物車：${byId(id).name}`); }
  if (t.dataset.detail) openModal(byId(Number(t.dataset.detail)));
  if (t.dataset.inc) { cart[t.dataset.inc]++; renderLists(); }
  if (t.dataset.dec) { const id = t.dataset.dec; cart[id]--; if (cart[id] <= 0) delete cart[id]; renderLists(); }
  if (t.dataset.remove) { delete cart[t.dataset.remove]; renderLists(); }
});
$("#searchInput").addEventListener("input", (e) => { state.q = e.target.value.trim(); renderProducts(); });
$("#sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; renderProducts(); });
$("#priceRange").addEventListener("input", (e) => { state.maxPrice = Number(e.target.value); $("#priceOut").textContent = money(state.maxPrice); renderProducts(); });
$("#budgetInput").addEventListener("input", renderLists);
$("#clearCart").addEventListener("click", () => { cart = {}; renderLists(); toast("購物車已清空"); });
$("#modalClose").addEventListener("click", closeModal);
$("#modalBackdrop").addEventListener("click", (e) => { if (e.target.id === "modalBackdrop") closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

// 測驗
$("#quizForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const skin = f.get("skin"), mood = f.get("mood"), focus = f.get("focus"), budget = Number(f.get("budget"));
  const scored = PRODUCTS.map((p) => ({ p, s:
    (p.cat === focus ? 3 : 0) + ((p.tags||[]).includes(skin) ? 2 : 0) + ((p.tags||[]).includes(mood) ? 2 : 0) +
    (p.price <= budget ? 1 : -2) + p.rating / 10 }))
    .sort((a, b) => b.s - a.s).slice(0, 3);
  $("#quizResult").innerHTML = `<h3>✨ 你的美妝推薦</h3>
    <p>依你的膚質（${skin}）、喜歡的妝感（${mood}）與想加強的「${focus}」，推薦先從 <strong>${focus}</strong> 分類開始，並留意標有「${skin}」的商品：</p>
    <div class="rec-grid">${scored.map(({ p }) => `
      <article class="card">${visual(p)}<div class="card-body">
        <span class="card-cat">${esc(p.cat)}</span><h3>${esc(p.name)}</h3>
        <div class="card-meta"><span class="price">${money(p.price)}</span><span class="rating">${stars(p.rating)}</span></div>
        <div class="card-actions"><button class="btn btn-primary" data-add="${p.id}">加入清單</button></div>
      </div></article>`).join("")}</div>`;
  $("#quizResult").scrollIntoView({ behavior: "smooth", block: "nearest" });
});

// 保養步驟
const ROUTINES = {
  am: [["洗臉","溫水或溫和洗面乳"],["化妝水","輕拍幫助吸收"],["精華","2–3 滴全臉"],["乳液","鎖住水分"],["防曬","硬幣大小用量"],["底妝＋彩妝","氣墊、腮紅、唇彩"]],
  pm: [["卸妝","卸妝水或卸妝油"],["洗臉","洗面乳二次清潔"],["化妝水","或濕敷 2–3 分鐘"],["面膜","每週 2–3 次，10–15 分鐘"],["精華","針對需求挑選"],["乳霜","晚間加強保濕"]]
};
function renderRoutine(key) {
  $("#routineList").innerHTML = ROUTINES[key].map(([t, d], i) =>
    `<li><span class="step-num">${i + 1}</span><strong>${t}</strong><span>${d}</span></li>`).join("");
}
document.querySelectorAll("[data-routine]").forEach((btn) => btn.addEventListener("click", () => {
  document.querySelectorAll("[data-routine]").forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", b === btn); });
  renderRoutine(btn.dataset.routine);
}));

// 指南 / 品牌 / FAQ / 關鍵字
$("#guideGrid").innerHTML = GUIDES.map((g, i) => `
  <article class="guide-card"><div class="g-icon" aria-hidden="true">${g.icon}</div>
    <p class="guide-meta">${g.cat} · 閱讀約 ${g.mins} 分鐘</p><h3>${g.title}</h3>
    <p class="guide-body" id="guide-${i}" hidden>${g.body}</p>
    <button class="link-btn" data-guide="${i}" aria-expanded="false">閱讀全文 ▾</button></article>`).join("");
document.querySelectorAll("[data-guide]").forEach((btn) => btn.addEventListener("click", () => {
  const body = $("#guide-" + btn.dataset.guide), open = body.hidden;
  body.hidden = !open; btn.setAttribute("aria-expanded", open);
  btn.textContent = open ? "收合內容 ▴" : "閱讀全文 ▾";
}));
$("#brandGrid").innerHTML = BRANDS.map((b) => `
  <article class="brand-card"><div class="brand-dot" style="background:${b.color}" aria-hidden="true">${b.name[0].toUpperCase()}</div>
    <h3>${b.name}</h3><p class="brand-style">${b.style}</p><p>${b.desc}</p></article>`).join("");
$("#faqList").innerHTML = FAQS.map((f, i) => `
  <div class="faq-item"><button class="faq-q" data-faq="${i}" aria-expanded="false">${f.q}<span aria-hidden="true">＋</span></button>
  <div class="faq-a" id="faq-${i}" hidden>${f.a}</div></div>`).join("");
document.querySelectorAll("[data-faq]").forEach((btn) => btn.addEventListener("click", () => {
  const body = $("#faq-" + btn.dataset.faq), open = body.hidden;
  body.hidden = !open; btn.setAttribute("aria-expanded", open);
  btn.querySelector("span").textContent = open ? "－" : "＋";
}));
$("#keywordChips").innerHTML = KEYWORDS.map((k) => `<button class="keyword-chip" data-kw="${k}">${k}</button>`).join("");

// 表單驗證
$("#contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const name = String(f.get("name") || "").trim(), email = String(f.get("email") || "").trim(), msg = String(f.get("message") || "").trim();
  const err = !name ? "請填寫姓名。" : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Email 格式不正確，請再檢查一次。"
    : msg.length < 5 ? "訊息內容至少需要 5 個字。" : "";
  $("#formError").textContent = err;
  $("#formSuccess").hidden = !!err;
  if (!err) { e.target.reset(); toast("回饋已送出，謝謝你！"); }
});

// 導覽 / 主題 / 回頂 / 統計動畫
$("#navToggle").addEventListener("click", () => {
  const nav = $("#mainNav"), open = nav.classList.toggle("open");
  $("#navToggle").setAttribute("aria-expanded", open);
});
document.querySelectorAll("#mainNav a").forEach((a) => a.addEventListener("click", () => $("#mainNav").classList.remove("open")));
const applyTheme = (t) => { document.documentElement.dataset.theme = t; $("#themeToggle").textContent = t === "dark" ? "☀️" : "🌙"; localStorage.setItem("kbeauty-theme", t); };
applyTheme(localStorage.getItem("kbeauty-theme") || "light");
$("#themeToggle").addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
window.addEventListener("scroll", () => { $("#backTop").hidden = window.scrollY < 500; }, { passive: true });
$("#backTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
document.querySelectorAll("[data-count]").forEach((el) => {
  const target = Number(el.dataset.count); let n = 0;
  const tick = () => { n++; el.textContent = n; if (n < target) setTimeout(tick, 55); };
  tick();
});
$("#year").textContent = new Date().getFullYear();
renderChips(); renderRoutine("am");
$("#resultCount").textContent = "商品載入中…";
fetch("products.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
  .then((data) => {
    PRODUCTS = Array.isArray(data) ? data : [];
    const stat = document.querySelector("[data-count]"); if (stat) stat.textContent = PRODUCTS.length;
    renderProducts(); renderLists();
  })
  .catch(() => {
    $("#resultCount").textContent = "⚠️ 商品資料載入失敗，請重新整理頁面；若是直接開啟檔案，請改用本機伺服器或線上網址開啟。";
    $("#productEmpty").hidden = false;
    $("#productEmpty").textContent = "商品資料（products.json）載入失敗。";
  });
