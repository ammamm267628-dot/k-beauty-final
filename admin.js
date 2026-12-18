// K-Beauty 後台儀表板：唯讀預覽 + GitHub token 登入後編輯 products.json 並寫回 repo
const $ = (s) => document.querySelector(s);
const money = (n) => "NT$" + Math.round(n).toLocaleString("zh-TW");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const OWNER = "ammamm267628-dot", REPO = "k-beauty-final", PATH = "products.json";
const API = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`;
const TOKEN_KEY = "kbeauty-admin-token";
let products = [], fileSha = null, dirty = false;
let token = localStorage.getItem(TOKEN_KEY) || "";

let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2600);
}
const b64encode = (str) => btoa(String.fromCharCode(...new TextEncoder().encode(str)));
const b64decode = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
const ghHeaders = () => ({ Authorization: "Bearer " + token, Accept: "application/vnd.github+json" });

function setDirty(v) {
  dirty = v;
  $("#dirtyHint").hidden = !v;
  $("#saveBtn").disabled = !token || !v;
}
function applyAuthUI() {
  const logged = !!token;
  $("#loginState").textContent = logged ? "✅ 已登入（可編輯）" : "唯讀預覽（未登入）";
  $("#loginState").className = "pill " + (logged ? "pill-ok" : "pill-low");
  $("#logoutBtn").hidden = !logged;
  $("#loginSection").hidden = logged;
  $("#readonlyHint").hidden = logged;
  $("#addBtn").disabled = !logged;
  setDirty(dirty);
  renderTable();
}

async function loadPublic() {
  const r = await fetch("products.json", { cache: "no-cache" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  products = await r.json();
}
async function loadFromGitHub() {
  const r = await fetch(API + "?ref=main", { headers: ghHeaders(), cache: "no-cache" });
  if (r.status === 401 || r.status === 403) throw new Error("token 無效或權限不足，請確認 token 只授權 k-beauty-final 且 Contents 為 Read and write。");
  if (r.status === 404) throw new Error("找不到 products.json，請確認 token 有選到 k-beauty-final repo。");
  if (!r.ok) throw new Error("GitHub 回應錯誤（HTTP " + r.status + "），請稍後再試。");
  const data = await r.json();
  fileSha = data.sha;
  products = JSON.parse(b64decode(data.content));
}

function renderStats() {
  const n = products.length;
  const cats = [...new Set(products.map((p) => p.cat))];
  const avgPrice = n ? products.reduce((a, p) => a + p.price, 0) / n : 0;
  const avgRating = n ? products.reduce((a, p) => a + p.rating, 0) / n : 0;
  const stock = products.reduce((a, p) => a + (p.stock || 0), 0);
  const hot = products.filter((p) => p.hot).length;
  const cards = [[n, "商品總數"], [cats.length, "分類數"], [money(avgPrice), "平均價格"],
    [avgRating.toFixed(2) + " ★", "平均評分"], [stock, "總庫存"], [hot, "人氣商品"]];
  $("#statGrid").innerHTML = cards.map(([v, l]) =>
    `<div class="stat-card"><strong>${esc(v)}</strong><span>${l}</span></div>`).join("");
  const bar = (label, val, max, text) =>
    `<div class="bar-row"><span>${esc(label)}</span><div class="bar-track"><div class="bar-fill" style="width:${max ? Math.max(3, (val / max) * 100) : 0}%"></div></div><strong>${esc(text)}</strong></div>`;
  const byCat = cats.map((c) => {
    const list = products.filter((p) => p.cat === c);
    return { c, count: list.length, avg: list.reduce((a, p) => a + p.price, 0) / list.length };
  });
  $("#catChart").innerHTML = byCat.map((x) => bar(x.c, x.count, Math.max(...byCat.map((y) => y.count), 1), x.count + " 件")).join("") || "<p>尚無資料</p>";
  $("#priceChart").innerHTML = byCat.map((x) => bar(x.c, x.avg, Math.max(...byCat.map((y) => y.avg), 1), money(x.avg))).join("") || "<p>尚無資料</p>";
  const ranges = [["NT$400 以下", 0, 400], ["NT$401–550", 401, 550], ["NT$551–700", 551, 700], ["NT$701 以上", 701, Infinity]];
  const rangeCounts = ranges.map(([l, lo, hi]) => ({ l, n: products.filter((p) => p.price >= lo && p.price <= hi).length }));
  $("#rangeChart").innerHTML = rangeCounts.map((x) => bar(x.l, x.n, Math.max(...rangeCounts.map((y) => y.n), 1), x.n + " 件")).join("");
  $("#hotList").innerHTML = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 5).map((p) =>
    `<li><img src="${esc(p.image)}" alt="${esc(p.name)} 縮圖" loading="lazy"><span class="grow"><strong>${esc(p.name)}</strong><br><small>${esc(p.cat)} · ${money(p.price)}</small></span><span class="pill pill-hot">★ ${p.rating}（${p.reviews}）</span></li>`).join("");
}

function statusPill(p) {
  if (!p.stock) return '<span class="pill pill-out">缺貨</span>';
  if (p.stock < 20) return '<span class="pill pill-low">低庫存</span>';
  return '<span class="pill pill-ok">正常</span>';
}
function renderTable() {
  const q = $("#adminSearch").value.trim().toLowerCase(), cat = $("#adminCat").value;
  const list = products.filter((p) =>
    (cat === "全部" || p.cat === cat) &&
    (p.name + p.cat + p.brand).toLowerCase().includes(q));
  const dis = token ? "" : "disabled";
  $("#productRows").innerHTML = list.map((p) => `
    <tr>
      <td><img src="${esc(p.image)}" alt="${esc(p.name)} 縮圖" loading="lazy"></td>
      <td><strong>${esc(p.name)}</strong>${p.hot ? ' <span class="pill pill-hot">人氣</span>' : ""}<br><small>${esc(p.brand)}</small></td>
      <td>${esc(p.cat)}</td><td>${money(p.price)}</td><td>★ ${p.rating}（${p.reviews}）</td>
      <td>${p.stock ?? 0}</td><td>${statusPill(p)}</td>
      <td><button class="row-btn" data-edit="${p.id}" ${dis}>編輯</button><button class="row-btn danger" data-del="${p.id}" ${dis}>刪除</button></td>
    </tr>`).join("") || '<tr><td colspan="8" style="text-align:center;color:var(--muted)">找不到符合條件的商品。</td></tr>';
  $("#adminMsg").textContent = `共 ${list.length} 件商品` + (cat !== "全部" ? `（分類：${cat}）` : "");
}
function renderAll() { renderStats(); renderTable(); }

function openEdit(p) {
  $("#editTitle").textContent = p ? `編輯商品：${p.name}` : "新增商品";
  $("#f-id").value = p ? p.id : "";
  $("#f-name").value = p?.name || ""; $("#f-cat").value = p?.cat || CATEGORIES[1];
  $("#f-brand").value = p?.brand || ""; $("#f-price").value = p?.price ?? "";
  $("#f-rating").value = p?.rating ?? 4.5; $("#f-reviews").value = p?.reviews ?? 0;
  $("#f-stock").value = p?.stock ?? 20; $("#f-image").value = p?.image || "images/product-01.jpg";
  $("#f-tags").value = (p?.tags || []).join(", ");
  $("#f-feature").value = p?.feature || ""; $("#f-tip").value = p?.tip || "";
  $("#f-hot").checked = !!p?.hot; $("#f-featured").checked = !!p?.featured;
  $("#editPreview").src = $("#f-image").value;
  $("#editError").textContent = "";
  $("#editBackdrop").hidden = false;
}
function closeEdit() { $("#editBackdrop").hidden = true; }

document.addEventListener("click", (e) => {
  const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
  if (ed && token) openEdit(products.find((p) => p.id === Number(ed.dataset.edit)));
  if (del && token) {
    const p = products.find((x) => x.id === Number(del.dataset.del));
    if (p && confirm(`確定要刪除「${p.name}」嗎？（按儲存到 GitHub 後才會正式生效）`)) {
      products = products.filter((x) => x.id !== p.id);
      setDirty(true); renderAll(); toast("已刪除，記得按「儲存到 GitHub」");
    }
  }
});
$("#f-image").addEventListener("input", (e) => { $("#editPreview").src = e.target.value; });
$("#addBtn").addEventListener("click", () => token && openEdit(null));
$("#editClose").addEventListener("click", closeEdit);
$("#editCancel").addEventListener("click", closeEdit);
$("#editBackdrop").addEventListener("click", (e) => { if (e.target.id === "editBackdrop") closeEdit(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeEdit(); });

$("#editForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#f-name").value.trim(), price = Number($("#f-price").value);
  if (!name || !(price >= 0)) { $("#editError").textContent = "請填寫商品名稱與正確價格。"; return; }
  const id = $("#f-id").value ? Number($("#f-id").value) : Math.max(0, ...products.map((p) => p.id)) + 1;
  const item = {
    id, name, cat: $("#f-cat").value, brand: $("#f-brand").value.trim() || "韓系美妝風格",
    price, rating: Math.min(5, Math.max(0, Number($("#f-rating").value) || 0)),
    reviews: Math.max(0, Number($("#f-reviews").value) || 0),
    tags: $("#f-tags").value.split(/[,，]/).map((t) => t.trim()).filter(Boolean),
    feature: $("#f-feature").value.trim(), tip: $("#f-tip").value.trim(),
    hot: $("#f-hot").checked, featured: $("#f-featured").checked,
    stock: Math.max(0, Number($("#f-stock").value) || 0),
    image: $("#f-image").value.trim() || "images/product-01.jpg",
  };
  const i = products.findIndex((p) => p.id === id);
  if (i >= 0) products[i] = item; else products.push(item);
  setDirty(true); renderAll(); closeEdit();
  toast("已套用修改，記得按「儲存到 GitHub」");
});

$("#loginBtn").addEventListener("click", async () => {
  const v = $("#tokenInput").value.trim();
  if (!v) { $("#loginMsg").textContent = "請先貼上 token（只貼在這裡，不要傳給任何人）。"; return; }
  token = v; $("#loginMsg").textContent = "登入驗證中…";
  try {
    await loadFromGitHub();
    localStorage.setItem(TOKEN_KEY, token);
    $("#tokenInput").value = "";
    setDirty(false); renderAll(); applyAuthUI();
    toast("登入成功，已載入 GitHub 最新商品資料");
  } catch (err) {
    token = ""; localStorage.removeItem(TOKEN_KEY);
    $("#loginMsg").textContent = "⚠️ " + err.message;
    applyAuthUI();
  }
});
$("#logoutBtn").addEventListener("click", async () => {
  token = ""; fileSha = null; localStorage.removeItem(TOKEN_KEY);
  setDirty(false);
  try { await loadPublic(); } catch { /* 保留現有資料 */ }
  renderAll(); applyAuthUI(); toast("已登出，token 已清除");
});
$("#reloadBtn").addEventListener("click", async () => {
  if (dirty && !confirm("有未儲存的修改，重新載入會捨棄這些修改，確定嗎？")) return;
  try {
    if (token) await loadFromGitHub(); else await loadPublic();
    setDirty(false); renderAll(); toast("已重新載入最新商品資料");
  } catch (err) { $("#adminMsg").textContent = "⚠️ 載入失敗：" + err.message; }
});
$("#saveBtn").addEventListener("click", async () => {
  if (!token || !dirty) return;
  $("#saveBtn").disabled = true; $("#adminMsg").textContent = "儲存到 GitHub 中…";
  try {
    if (!fileSha) { // 只取得最新 sha，不覆蓋本機修改
      const head = await fetch(API + "?ref=main", { headers: ghHeaders(), cache: "no-cache" });
      if (!head.ok) throw new Error("無法取得 products.json 版本資訊（HTTP " + head.status + "）。");
      fileSha = (await head.json()).sha;
    }
    const r = await fetch(API, {
      method: "PUT", headers: { ...ghHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Update products.json via K-Beauty admin dashboard",
        content: b64encode(JSON.stringify(products, null, 2) + "\n"),
        sha: fileSha, branch: "main",
      }),
    });
    if (r.status === 409) throw new Error("資料已被其他人更新（版本衝突），請按「重新載入」取得最新資料後再編輯。");
    if (r.status === 401 || r.status === 403) throw new Error("token 無效或沒有寫入權限，請確認 Contents 為 Read and write。");
    if (!r.ok) throw new Error("儲存失敗（HTTP " + r.status + "），請稍後再試。");
    const data = await r.json();
    fileSha = data.content?.sha || fileSha;
    setDirty(false);
    $("#adminMsg").textContent = "✅ 已儲存到 GitHub，約 1 分鐘後前台重新整理即可看到更新。";
    toast("儲存成功 ✅");
  } catch (err) {
    $("#adminMsg").textContent = "⚠️ " + err.message;
    setDirty(true);
  }
});

$("#adminSearch").addEventListener("input", renderTable);
$("#adminCat").addEventListener("change", renderTable);
$("#adminCat").innerHTML = CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
$("#f-cat").innerHTML = CATEGORIES.slice(1).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");

const applyTheme = (t) => { document.documentElement.dataset.theme = t; $("#themeToggle").textContent = t === "dark" ? "☀️" : "🌙"; localStorage.setItem("kbeauty-theme", t); };
applyTheme(localStorage.getItem("kbeauty-theme") || "light");
$("#themeToggle").addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

(async () => {
  try {
    if (token) { await loadFromGitHub(); }
    else { await loadPublic(); }
  } catch (err) {
    if (token) { // 已存 token 失效：退回唯讀並提示
      token = ""; localStorage.removeItem(TOKEN_KEY);
      $("#loginMsg").textContent = "⚠️ 先前儲存的 token 已失效，請重新登入。" ;
      try { await loadPublic(); } catch { $("#adminMsg").textContent = "⚠️ 商品資料載入失敗，請重新整理。"; }
    } else {
      $("#adminMsg").textContent = "⚠️ 商品資料載入失敗（products.json），請用線上網址或本機伺服器開啟後台。";
    }
  }
  renderAll(); applyAuthUI();
})();
