{
// ---------- outils ----------
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mel = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = (s) => { const [a, m, j] = s.split("-").map(Number); return Math.round(Date.UTC(a, m - 1, j) / 864e5); };
const auj = () => num(jour());
const hn = (s) => { let x = 5381; for (const c of s) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return x; }, hsh = (s) => hn(s).toString(36);
const s_ = (n) => n > 1 ? "s" : "";

// ---------- contenu ----------
const COUL = { OSPF: "#1b5e9b", "Sécurité": "#a8322a", ACL: "#a34d00", NAT: "#6b3fa0", Gestion: "#2b6e3f", Adressage: "#0b6b75", "Wi-Fi": "#a12c68" };
DATA.forEach((t) => { t.c = COUL[t.ligne]; t.labs = [].concat(t.id === "ipv6" ? ["ra", "eui"] : t.lab || []); t.q.forEach((q) => { q.th = t; q.k = t.id + "-" + hsh(q.t + (q.id || q.q)); }); });
const TH = Object.fromEntries(DATA.map((t) => [t.id, t])), TOUT = DATA.flatMap((t) => t.q);
const LEXQ = LEX.map(([m, d, c]) => ({ t: "lex", q: m, d, th: TH[c], k: "lex-" + hsh(m) }));
const CLE = Object.fromEntries([...TOUT, ...LEXQ].map((q) => [q.k, q]));
// Fabrique un QCM de définition, avec des distracteurs de la même ligne.
function qcmLex(x) {
 const v = mel(LEXQ.filter((y) => y !== x && y.th.ligne === x.th.ligne)).sort((a, b) => (b.th === x.th) - (a.th === x.th)).slice(0, 6), t = mel(v).slice(0, 3), e = `${x.q} : ${x.d.toLowerCase().slice(0, 1) + x.d.slice(1)}.`;
 return Math.random() < .5 ? { t: "qcm", q: `Que désigne « ${x.q} » ?`, o: [x, ...t].map((y) => y.d), e } : { t: "qcm", q: `Quel terme correspond à cette définition : « ${x.d} » ?`, o: [x, ...t].map((y) => y.q), e };
}

// ---------- sauvegarde ----------
const NOM = "grandes-lignes-1", neuf = () => ({ v: 1, b: {}, enq: {}, j: {}, ex: [], rec: 0, exam: null, jr: null, df: null, enc: null });
let S = neuf();
const DATE = /^\d{4}-\d\d-\d\d$/;
const bon = (x) => x && x.v === 1 && x.b && typeof x.b === "object" ? { ...neuf(), ...x, exam: DATE.test(x.exam) ? x.exam : null, ex: Array.isArray(x.ex) ? x.ex : [] } : null;
try { S = bon(JSON.parse(localStorage.getItem(NOM))) || S; } catch (e) { /* pas de mémoire : on joue quand même */ }
const sauve = () => { try { localStorage.setItem(NOM, JSON.stringify(S)); } catch (e) { /* idem */ } };
const reste = () => S.exam ? num(S.exam) - auj() : null;
// Boîtes de Leitner : plus on réussit, plus on attend. À l'approche de l'examen, tout revient, étalé sur les 4 derniers jours.
const ATT = [0, 1, 2, 4, 7, 12];
function note(q, ok) {
 const b = S.b[q.k] || { n: 0, e: 0, d: 0 }, r = reste();
 b.n = ok ? Math.min(5, b.n + 1) : 0; if (!ok) b.e++;
 b.d = auj() + (!ok ? 0 : r > 0 ? Math.min(ATT[b.n], Math.max(1, r - 1 - hn(q.k) % 4)) : ATT[b.n]);
 S.b[q.k] = b; S.j[jour()] = (S.j[jour()] || 0) + 1; sauve();
}
const reussi = (q) => (S.b[q.k] || {}).n >= 1;
const maitre = (t) => t.q.filter(reussi).length / t.q.length;
const crans = (t) => { const m = maitre(t); return (m >= .3) + (m >= .6) + (m >= .85 && !!S.enq[t.id]); };
const faibles = () => Object.values(CLE).filter((q) => { const b = S.b[q.k]; return b && b.e && b.n < 2; }).sort((a, b) => S.b[b.k].e - S.b[a.k].e);
const dues = () => Object.values(CLE).filter((q) => { const b = S.b[q.k]; return b && b.d <= auj(); });
const du = (q) => { const b = S.b[q.k]; return !b ? 1 : b.d <= auj() ? 2 + Math.min(b.e, 3) : 0; };
const choisir = (l, n) => mel(l).map((q) => [du(q) + Math.random() * 1.5, q]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);
const serie = () => { let n = 0, d = new Date(); if (!S.j[jour(d)]) d.setDate(d.getDate() - 1); while (S.j[jour(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };

// ---------- affichage ----------
const app = $("#app"); let stop = null;
const IC = { gare: '<path d="M5 17V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM5 11h14M8 19l-2 3M16 19l2 3M9 15h.01M15 15h.01"/>', defi: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6M12 2v3"/>', labo: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', examen: '<path d="M6 3h9l4 4v14H6zM9 12l2 2 4-4M9 18h6"/>', carnet: '<path d="M5 4h13v16H5zM9 4v16M12 9h3M12 13h3"/>' };
const NAV = [["gare", "Gare"], ["defi", "Défi"], ["labo", "Labos"], ["examen", "Examen"], ["carnet", "Carnet"]];
function aff(h, on, c) { if (stop) { stop(); stop = null; } app.innerHTML = h; app.style.setProperty("--c", c || "#14493f"); $("#nav").innerHTML = NAV.map(([i, n]) => `<a href="#${i}" ${on === i ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg>${n}</a>`).join(""); scrollTo(0, 0); }
const tete = (h1, p, ret) => `<header class="top"><div class="w">${ret || ""}<h1>${h1}</h1><p>${p}</p></div></header>`;

// ---------- la gare ----------
// Le programme du jour se calcule avec les jours restants : un jour manqué est rattrapé tout seul.
function programme() {
 const j = reste(), l = [], d = dues().length;
 if (j === 0) return [{ h: "carnet", n: "Relire les pièges", d: "Une ligne par chapitre", m: 5 }];
 if (d) l.push({ h: "revoir", n: "Révisions du jour", d: `${d} question${s_(d)} à revoir`, m: Math.ceil(Math.min(d, 20) * .6) });
 if (j === null || j > 0) {
  if (!S.jr || S.jr.d !== jour() || !Array.isArray(S.jr.ch)) {
   const r = DATA.filter((t) => crans(t) < 2), k = Math.min(3, Math.max(1, Math.ceil(r.length / Math.max(1, (j === null ? 14 : j) - 2))));
   S.jr = { d: jour(), but: r.length ? 2 : 3, ch: (r.length ? r.slice(0, k) : DATA.filter((t) => crans(t) < 3).sort((a, b) => maitre(a) - maitre(b)).slice(0, 2)).map((t) => t.id) }; sauve();
  }
  S.jr.ch.filter((i) => TH[i]).forEach((i) => { const t = TH[i], ok = crans(t) >= S.jr.but, q = Math.max(1, Math.ceil(t.q.length * (S.jr.but === 2 ? .6 : .85)) - t.q.filter(reussi).length); l.push({ h: "quai-" + i, v: t.n, c: t.c, n: t.nom, d: ok ? "Objectif du jour atteint" : `Encore ${q} question${s_(q)} à réussir`, m: q + (maitre(t) ? 0 : 5), ok }); });
 }
 if (j !== null && j <= 6 && j > 0 || DATA.every((t) => crans(t) >= 1)) l.push({ h: "examen", n: "Examen blanc", d: S.enc ? "Une copie est en cours" : "20 questions, avec points négatifs", m: 30, ok: !S.enc && S.ex.some((x) => x[0] === jour()) });
 else l.push({ h: "defi", n: "Défi rapide", d: "Tous les chapitres mélangés", m: 3, ok: S.df === jour() });
 return l;
}
const TRAIN = (x, c) => `<g transform="translate(${x} 0)"><path d="M2 8h50c10 0 18 6 20 15v3H2z" fill="${c}"/><path d="M8 12h9v6H8zM21 12h9v6h-9zM34 12h9v6h-9zM48 12h5c5 0 9 2 11 6H48z" fill="#fff"/><path d="M4 26h66v3H4z" fill="var(--ink)"/></g>`;
function voie(t) {
 const n = crans(t), p = Math.min(1, maitre(t) / .85) * (S.enq[t.id] || maitre(t) < .8 ? 1 : .94), X = 224 * p;
 return `<svg class="voie" viewBox="0 0 300 44" aria-hidden="true"><path d="M0 34h300" stroke="var(--rail)" stroke-width="9" stroke-dasharray="4 6"/><path d="M0 31h300" stroke="var(--ink)" stroke-width="2"/>${TRAIN(X, t.c)}${[.35, .7, 1].map((f, i) => `<g transform="translate(${Math.min(294, 72 + 224 * f)} 0)"><path d="M0 8v23" stroke="var(--ink)" stroke-width="2"/><circle cx="0" cy="6" r="4.500" fill="${n > i ? "#2fae5f" : "var(--bg)"}" stroke="var(--ink)" stroke-width="2"/></g>`).join("")}</svg>`;
}
function gare() {
 const j = reste(), P = programme(), fait = DATA.filter((t) => crans(t) === 3).length, L = [...new Set(DATA.map((t) => t.ligne))], n = S.j[jour()] || 0, se = serie();
 const tour = [...Array(12)].map((_, i) => `<path d="M60 12v${i % 3 ? 5 : 10}" transform="rotate(${i * 30} 60 60)" stroke="#16211e" stroke-width="${i % 3 ? 2 : 4}"/>`).join("");
 aff(`<header class="hall"><svg class="verriere" viewBox="0 0 800 130" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h800v130C740 40 580 14 400 14S60 40 0 130z" fill="#0d3029"/><path d="M0 130C60 40 220 14 400 14s340 26 400 116M0 96C80 22 230 0 400 0s320 22 400 96" fill="none" stroke="#5d9384" stroke-width="4"/>${[...Array(15)].map((_, i) => { const x = 50 + i * 50, a = (x - 400) / 400; return `<path d="M${x} ${14 + 100 * a * a * Math.abs(a)}L${400 + (x - 400) * 1.06} 0" stroke="#5d9384" stroke-width="3"/>`; }).join("")}</svg>
 <div class="w tete"><div><h1>Grandes lignes</h1><p>${j === null ? "Donne la date de ton examen dans le carnet pour avoir un programme sur mesure." : j > 1 ? "Un peu chaque jour, et tout sera revu à temps." : j === 1 ? "C’est demain. Revois tes points faibles, puis dors." : j === 0 ? "C’est aujourd’hui. Respire, tu connais la ligne." : "Examen passé. Tu peux continuer pour le plaisir."}</p></div>
 <svg class="horloge" viewBox="0 0 120 120" role="img" aria-label="${j === null ? "Date d’examen inconnue" : j > 0 ? `Examen dans ${j} jour${s_(j)}` : "Examen aujourd’hui ou passé"}"><circle cx="60" cy="60" r="57" fill="#fff" stroke="#16211e" stroke-width="6"/>${tour}<text x="60" y="${j === null ? 72 : 68}" text-anchor="middle" class="hj">${j === null ? "?" : Math.max(0, j)}</text>${j === null ? "" : `<text x="60" y="86" text-anchor="middle" class="hl">jour${s_(j)}</text>`}</svg></div>
 <div class="w"><section class="tableau" aria-labelledby="tb"><h2 id="tb">Départs du jour</h2>${P.map((x) => `<a href="#${x.h}" class="${x.ok ? "ok" : ""}"><span class="vo" ${x.c ? `style="background:${x.c}"` : ""}>${x.v || ""}</span><span class="de"><b>${esc(x.n)}</b>${esc(x.d)}</span><span class="mi">${x.ok ? "fait" : x.m + " min"}</span></a>`).join("")}</section></div></header>
 <div class="w"><p class="etat">${n ? `<b>${n}</b> réponse${s_(n)} aujourd’hui. ` : "Pas encore de réponse aujourd’hui. "}${se > 1 ? `<b>${se}</b> jours d’affilée. ` : ""}<b>${fait}</b> train${s_(fait)} arrivé${s_(fait)} sur ${DATA.length}.</p>
 ${L.map((l) => `<section class="ligne" style="--l:${COUL[l]}"><h2>Ligne ${l}</h2>${DATA.filter((t) => t.ligne === l).map((t) => `<a class="quai" href="#quai-${t.id}" aria-label="Quai ${t.n}, ${esc(t.nom)}, ${crans(t)} signal${crans(t) > 1 ? "aux" : ""} vert${s_(crans(t))} sur 3"><span class="pl">${t.n}</span><span class="nq">${esc(t.nom)}</span>${voie(t)}</a>`).join("")}</section>`).join("")}
 <p class="note">Le train avance avec tes réussites. Premier signal vert à 30 % des questions réussies, deuxième à 60 %, troisième à 85 % avec l’enquête résolue.</p></div>`, "gare");
}
function quai(t) {
 const n = Math.round(maitre(t) * 100), m = LEX.filter((x) => x[2] === t.id);
 aff(`${tete(esc(t.nom), esc(t.idee), `<a href="#gare" class="ret">← Gare</a><span class="plaque">Quai ${t.n}</span>`)}<div class="img"><div class="w"><h2>${esc(t.image[0])}</h2><p>${esc(t.image[1])}</p></div></div>
 <div class="w"><div class="acts"><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a><a class="btn pri" href="#enquete-${t.id}">${S.enq[t.id] ? "Rejouer l’enquête" : "Enquête"}</a>${t.labs.map((l) => `<a class="btn" href="#labo-${l}">Labo : ${esc(LABS[l].nom)}</a>`).join("")}<a class="btn" href="#cartes-${t.id}">Cartes et termes</a></div>
 ${voie(t)}<p class="mut">${n} % des questions réussies${S.enq[t.id] ? `, enquête résolue (${S.enq[t.id]} sur ${t.enq.et.length} du premier coup)` : ""}.</p>
 <h2>L’essentiel</h2><ul class="pts">${t.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><div class="piege"><h3>Le piège</h3><p>${esc(t.piege)}</p></div>
 <h2>Les termes à reconnaître</h2><dl class="lex">${m.map((x) => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join("")}</dl></div>`, "gare", t.c);
}

// ---------- une question, tous formats ----------
const code = (c) => c ? `<pre tabindex="0">${esc(c)}</pre>` : "";
const plat = (s, hex) => { s = String(s).trim().toLowerCase().replace(/\s/g, ""); return hex ? s.split(":").map((x) => x.replace(/^0+(?=.)/, "")).join(":") : s; };
const sol = (q) => q.t === "qcm" ? q.o[0] + ". " + q.e : q.t === "lex" ? q.d + "." : q.t === "carte" ? q.r : q.t === "expl" ? q.m : q.t === "ordre" ? q.o.join(" → ") : q.t === "relie" ? q.p.map((x) => x.join(" : ")).join(". ") : q.t === "tri" ? q.i.map((x) => x[0] + " : " + q.c[x[1]]).join(". ") : q.t === "ligne" ? "Il fallait : " + q.r.trim() + ". " + q.e : "Refais le calcul : les valeurs changent à chaque fois.";
const nomQ = (q) => q.t === "lex" ? `Que désigne « ${q.q} » ?` : q.q;
function poser(z, src, fini) {
 const q = src.t === "lex" ? qcmLex(src) : src.t === "calc" ? { ...src, ...src.g() } : src;
 const exp = (ok, t) => { note(src, ok); const d = document.createElement("div"); d.innerHTML = `<div class="exp ${ok ? "o" : "n"}" role="status"><b>${ok ? mel(["Voie libre", "Exact", "Bien vu"])[0] : "Signal rouge"}</b><p>${esc(t)}</p></div><button class="pri full" data-s>Continuer</button>`; z.append(d); const b = $("[data-s]", d); b.onclick = () => fini(ok); b.focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest" }); };
 z.innerHTML = `<p class="q">${esc(q.q)}</p>${code(q.c && q.t === "qcm" ? q.c : "")}<div class="z"></div>`; const r = $(".z", z);
 if (q.t === "qcm") {
  r.className = "opts"; r.innerHTML = mel(q.o.map((x, i) => [x, i])).map(([x, i]) => `<button data-i="${i}">${esc(x)}</button>`).join("");
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; $$("button", r).forEach((x) => { x.disabled = true; if (x.dataset.i === "0") x.classList.add("ok"); }); const ok = b.dataset.i === "0"; if (!ok) b.classList.add("no"); exp(ok, q.e); };
 } else if (q.t === "ligne") {
  r.className = "opts cli"; r.innerHTML = q.l.map((x, i) => `<button data-i="${i}">${esc(x)}</button>`).join("");
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const ok = +b.dataset.i === q.mal; $$("button", r).forEach((x, i) => { x.disabled = true; if (i === q.mal) x.classList.add("ok"); }); if (!ok) b.classList.add("no"); r.insertAdjacentHTML("beforeend", `<p class="corr">Ligne corrigée</p><pre>${esc(q.r.trim())}</pre>`); exp(ok, q.e); };
 } else if (q.t === "calc") {
  const nb = !q.ph && q.r.every((x) => /^\d+$/.test(x));
  r.innerHTML = `<form><input type="text" id="rep" ${nb ? 'inputmode="numeric"' : ""} placeholder="${q.ph || "Ta réponse"}" aria-label="Ta réponse" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="pri full">Vérifier</button></form>`;
  $("form", r).onsubmit = (e) => { e.preventDefault(); const i = $("#rep", r), v = plat(i.value, q.hex); if (!v) return i.focus(); const ok = q.r.some((x) => plat(x, q.hex) === v); i.disabled = true; i.classList.add(ok ? "good" : "bad"); $("button", r).remove(); exp(ok, (ok ? "" : `Réponse : ${q.r[0]}. `) + q.e); };
 } else if (q.t === "ordre") {
  const o = mel(q.o.map((_, i) => i)), p = []; let clos = false;
  const d = () => { r.innerHTML = `<div class="opts">${q.o.map((_, i) => `<button class="slot ${i < p.length ? "f" : ""}" data-r="${i}" ${i < p.length && !clos ? "" : "disabled"}><b>${i + 1}</b>${i < p.length ? esc(q.o[p[i]]) : ""}</button>`).join("")}</div>${clos ? "" : `<p class="sous">${p.length < o.length ? "Touche les étapes dans l’ordre" : "Touche une étape pour la retirer, ou vérifie"}</p>`}<div class="opts">${o.filter((i) => !p.includes(i)).map((i) => `<button data-p="${i}">${esc(q.o[i])}</button>`).join("")}${p.length === o.length && !clos ? '<button class="pri" data-v>Vérifier</button>' : ""}</div>`; };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || clos || b.disabled) return; if (b.dataset.p) p.push(+b.dataset.p); else if (b.dataset.r) p.splice(+b.dataset.r, 1); else { clos = true; d(); const ok = p.every((x, i) => x === i); $$(".slot", r).forEach((s, i) => s.classList.add(p[i] === i ? "good" : "bad")); return exp(ok, (ok ? "" : "Bon ordre : " + q.o.join(" → ") + ". ") + q.e); } d(); }; d();
 } else if (q.t === "relie") {
  let a = null, f = 0, n = 0; const G = mel(q.p.map((x, i) => i)), D = mel(G);
  r.innerHTML = `<p class="mut">Touche une case à gauche, puis sa partenaire à droite.</p><div class="duo"><div>${G.map((i) => `<button data-g="${i}">${esc(q.p[i][0])}</button>`).join("")}</div><div>${D.map((i) => `<button data-d="${i}">${esc(q.p[i][1])}</button>`).join("")}</div></div>`;
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.g) { $$(".sel", r).forEach((x) => x.classList.remove("sel")); a = b; b.classList.add("sel"); return; } if (!a) return; if (a.dataset.g === b.dataset.d) { [a, b].forEach((x) => { x.className = "good"; x.disabled = true; }); n++; a = null; if (n === q.p.length) exp(f === 0, (f ? `${f} mauvais essai${s_(f)}. ` : "") + q.e); } else { f++; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 600); } };
 } else if (q.t === "tri") {
  const l = mel(q.i); let i = 0; const f = [];
  const d = () => { r.innerHTML = `<div class="big">${esc(l[i][0])}</div><div class="row">${q.c.map((c, k) => `<button class="bo" data-k="${k}">${esc(c)}</button>`).join("")}</div><p class="mut">${i + 1} sur ${l.length}</p>`; };
  r.onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b || i >= l.length) return; f.push(+b.dataset.k === l[i][1]); i++; if (i < l.length) return d(); r.innerHTML = `<div class="opts">${l.map((x, k) => `<div class="slot f ${f[k] ? "good" : "bad"}">${esc(x[0])} : ${esc(q.c[x[1]])}</div>`).join("")}</div>`; exp(f.every(Boolean), q.e); }; d();
 } else if (q.t === "carte") {
  r.innerHTML = `<button class="flip">Dis la réponse à voix haute, puis touche la carte</button>`;
  $(".flip", r).onclick = () => { r.innerHTML = `<div class="flip r">${esc(q.r)}</div><div class="row"><button data-n>À revoir</button><button class="pri" data-o>Je savais</button></div>`; $("[data-n]", r).onclick = () => { note(q, false); fini(false); }; $("[data-o]", r).onclick = () => { note(q, true); fini(true); }; };
 } else {
  r.innerHTML = `<textarea id="rep" aria-label="Ta réponse" placeholder="Explique avec tes mots. Tu peux aussi le dire à voix haute."></textarea><button class="pri full" data-c>Comparer avec le modèle</button>`;
  $("[data-c]", r).onclick = () => { const x = $("#rep", r).value.trim();
   r.innerHTML = `${x ? `<div class="exp"><b>Ta réponse</b><p>${esc(x)}</p></div>` : ""}<div class="exp o"><b>Une bonne réponse</b><p>${esc(q.m)}</p></div><h3>Coche les idées que tu avais</h3>${q.idees.map((k, i) => `<label class="k"><input type="checkbox" id="k${i}">${esc(k)}</label>`).join("")}<button class="pri full" data-f>Valider</button>`;
   $("[data-f]", r).onclick = () => { const ok = $$("input:checked", r).length / q.idees.length >= .6; note(q, ok); fini(ok); }; };
 }
}

// ---------- séries de questions ----------
function serieQ(liste, titre, retour, on, c, sec) {
 liste = [...liste]; let i = 0, faits = 0, bons = 0, pts = 0, suite = 0; const rate = [], fin = sec ? Date.now() + sec * 1000 : 0;
 aff(`<div class="w"><div class="meta"><span id="ti"></span><span id="ho"></span></div><div class="bar"><i id="ba" style="width:0"></i></div><div id="zq"></div></div>`, on, c);
 const bilan = () => {
  if (stop) { stop(); stop = null; } const rec = sec && pts > S.rec; if (sec) { S.df = jour(); if (rec) S.rec = pts; sauve(); }
  aff(`<div class="w"><p class="score">${sec ? pts : `${bons}/${faits}`}</p><h2 class="ss">${sec ? (rec ? "points, nouveau record" : `points. Record : ${S.rec}`) : rate.length ? "réussies du premier coup" : "sans faute"}</h2><div class="row">${rate.length ? '<button class="pri" id="enc">Refaire les ratées</button>' : ""}<a class="btn ${rate.length ? "" : "pri"}" href="#${retour}" id="ret">Terminer</a></div>${rate.length ? `<h2>À revoir</h2><div class="list">${rate.map((q) => `<div><b>${esc(nomQ(q))}</b>${esc(sol(q))}</div>`).join("")}</div>` : ""}</div>`, on, c);
  if (rate.length) $("#enc").onclick = () => serieQ(mel(rate), "On reprend", retour, on, c);
  $("#ret").onclick = (e) => { if (location.hash === "#" + retour) { e.preventDefault(); route(); } };
 };
 const suiv = () => { if (i >= liste.length || (sec && Date.now() > fin)) return bilan(); const q = liste[i], re = rate.includes(q); $("#ti").textContent = re && !sec ? "Deuxième essai" : titre + ", quai " + q.th.n; if (!sec) { $("#ho").textContent = `${i + 1} sur ${liste.length}`; $("#ba").style.width = 100 * i / liste.length + "%"; }
  poser($("#zq"), q, (ok) => { i++; if (!re) { faits++; if (ok) bons++; else { rate.push(q); if (!sec) liste.splice(Math.min(i + 3, liste.length), 0, q); } } if (ok) { suite++; pts += 10 + Math.min(suite - 1, 5) * 2; } else suite = 0; scrollTo(0, 0); suiv(); }); };
 if (sec) { const h = setInterval(() => { const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); $("#ho").textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}, ${pts} pts${suite > 2 ? `, combo ${suite}` : ""}`; $("#ba").style.width = 100 * r / sec + "%"; }, 250); stop = () => clearInterval(h); }
 suiv();
}
function defi() {
 let ch = new Set(DATA.map((t) => t.id)), mn = 3;
 aff(`${tete("Défi rapide", "Le plus de bonnes réponses avant le départ. Les réussites à la suite rapportent plus.")}<div class="w"><h2>Combien de temps ?</h2>${puces("mn", ["2 minutes", "3 minutes", "5 minutes"], 1)}<h2>Quels quais ?</h2><div class="chips" id="ch">${DATA.map((t) => `<button data-t="${t.id}" aria-pressed="true">${t.n}. ${esc(t.nom)}</button>`).join("")}</div><button id="au">Tout enlever</button><button class="pri full" id="go">Lancer le défi</button><p class="mut">Record : ${S.rec} points. Tu peux toujours finir la question en cours.</p></div>`, "defi");
 choixPuces(app, "mn", (i) => (mn = [2, 3, 5][i]));
 const maj = () => { $$("#ch button").forEach((b) => b.setAttribute("aria-pressed", ch.has(b.dataset.t))); $("#go").disabled = !ch.size; $("#au").textContent = ch.size ? "Tout enlever" : "Tout remettre"; };
 $("#ch").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; ch.has(b.dataset.t) ? ch.delete(b.dataset.t) : ch.add(b.dataset.t); maj(); };
 $("#au").onclick = () => { ch = new Set(ch.size ? [] : DATA.map((t) => t.id)); maj(); };
 $("#go").onclick = () => serieQ(mel([...choisir(TOUT.filter((q) => ch.has(q.th.id) && q.t !== "expl"), 60), ...choisir(LEXQ.filter((q) => ch.has(q.th.id)), 20)]), "Défi", "defi", "defi", null, mn * 60);
}
function enquete(t) {
 const E = t.enq; let i = 0, un = 0;
 const vue = () => {
  const s = E.et[i]; let premier = true;
  aff(`${tete(esc(E.titre), i ? `Étape ${i + 1} sur ${E.et.length}` : `<b>Ton rôle : ${esc(E.role.toLowerCase())}.</b> ${esc(E.intro)}`, `<a href="#quai-${t.id}" class="ret">← Quitter</a>`)}<div class="w"><p class="scene">${esc(s.s)}</p>${code(s.c)}<p class="q">${esc(s.q)}</p><div class="opts">${mel(s.o.map((x, k) => [x, k])).map(([x, k]) => `<button data-k="${k}">${esc(x[0])}</button>`).join("")}</div><div id="co" aria-live="polite"></div></div>`, "gare", t.c);
  $(".opts").onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const o = s.o[+b.dataset.k]; b.classList.add(o[1] ? "ok" : "no"); b.disabled = true;
   if (o[1]) { un += premier; $$(".opts button").forEach((x) => (x.disabled = true)); }
   premier = false; $("#co").innerHTML = `<div class="exp ${o[1] ? "o" : "n"}"><b>${o[1] ? "Ça marche" : "Voie sans issue"}</b><p>${esc(o[2])}${o[1] ? "" : " Essaie autre chose."}</p></div>${o[1] ? `<button class="pri full" id="su">${i < E.et.length - 1 ? "Continuer" : "Conclure"}</button>` : ""}`; const n = $("#su"); if (n) { n.onclick = () => { i++; i < E.et.length ? vue() : fin(); }; n.focus({ preventScroll: true }); } ($("#su") || $("#co")).scrollIntoView({ block: "nearest" }); };
 };
 const fin = () => { S.j[jour()] = (S.j[jour()] || 0) + 1; S.enq[t.id] = Math.max(S.enq[t.id] || 0, un, 1); sauve();
  aff(`${tete("Enquête résolue", esc(E.fin))}<div class="w"><p class="score">${un}/${E.et.length}</p><h2 class="ss">du premier coup</h2><div class="row"><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a><a class="btn" href="#quai-${t.id}">Retour au quai</a></div></div>`, "gare", t.c); };
 vue();
}
function labo(n) {
 if (!LABS[n]) return aff(`${tete("Les labos", "Rien à réciter : tu touches, ça bouge, tu comprends.")}<div class="w list hautlist">${Object.entries(LABS).map(([k, l]) => `<a href="#labo-${k}" style="--l:${TH[l.theme].c}" class="lb"><b>${esc(l.nom)}</b>Quai ${TH[l.theme].n}, ${esc(TH[l.theme].nom)}</a>`).join("")}</div>`, "labo");
 const l = LABS[n], t = TH[l.theme]; aff(`${tete(esc(l.nom), esc(l.txt), `<a href="#labo" class="ret">← Labos</a>`)}<div class="w"><div class="lab"></div><a class="btn full" href="#quai-${t.id}">Aller au quai ${t.n} : ${esc(t.nom)}</a></div>`, "labo", t.c); l.monter($(".lab"));
}

// ---------- examen blanc : QCM, +1, -0,5, 0 ----------
const nb = (x, d = 1) => x.toLocaleString("fr-BE", { maximumFractionDigits: d });
function creerExamen(n) {
 const l = [], part = Math.round(n * .2), qs = TOUT.filter((q) => q.t === "qcm"); // 80 % de questions du jeu, 20 % de termes
 const equi = (src, k) => { const r = Object.fromEntries(DATA.map((t) => [t.id, choisir(src.filter((q) => q.th === t), 99)])), o = []; while (o.length < k) { const av = o.length; for (const t of mel(DATA)) if (o.length < k && r[t.id].length) o.push(r[t.id].shift()); if (av === o.length) break; } return o; };
 equi(qs, n - part).concat(equi(LEXQ, part)).forEach((q) => { const x = q.t === "lex" ? qcmLex(q) : q, o = mel([0, 1, 2, 3]); l.push({ k: q.k, q: x.q, c: x.c || "", o: o.map((i) => x.o[i]), v: o.indexOf(0), e: x.e, r: null, h: false }); });
 S.enc = { s: 0, max: n * 90, i: 0, q: mel(l) }; sauve();
}
function examen() {
 const h = S.ex.reduce((a, x) => [a[0] + (x[6] || 0), a[1] + (x[7] || 0)], [0, 0]);
 aff(`${tete("Examen blanc", "Un QCM comme le vrai : +1 si c’est juste, −0,5 si c’est faux, 0 si tu t’abstiens.")}<div class="w">${S.enc ? `<div class="exp"><b>Une copie est en cours</b><p>${S.enc.q.filter((x) => x.r !== null).length} réponse(s) sur ${S.enc.q.length}.</p></div><div class="row"><button class="pri" id="rep">Reprendre</button><button id="aba">Abandonner</button></div>` : `<h2>Quelle longueur ?</h2><div class="opts">${[[20, "20 questions, 30 minutes"], [40, "40 questions, 1 heure"], [60, "60 questions, 1 h 30"]].map((x) => `<button data-n="${x[0]}">${x[1]}</button>`).join("")}</div><p class="mut">Tu peux quitter et reprendre plus tard : le temps s’arrête.</p>`}
 <h2>Répondre ou s’abstenir ?</h2><table class="tb"><tr><th>Propositions éliminées</th><th>Gain moyen</th><th>Que faire</th></tr><tr><td>Aucune</td><td>−0,125</td><td>S’abstenir</td></tr><tr><td>1 sur 4</td><td>0</td><td>Au choix</td></tr><tr><td>2 sur 4</td><td>+0,25</td><td>Répondre</td></tr></table><p class="mut">Coche « J’hésite » pendant l’examen : tu verras si tes hésitations te rapportent des points.</p>
 ${h[0] >= 5 ? `<p><b>Tes hésitations jusqu’ici :</b> ${h[1]} juste${s_(h[1])} sur ${h[0]}. ${h[1] * 3 > h[0] ? "Tu as intérêt à répondre." : "Tu as intérêt à t’abstenir plus souvent."}</p>` : ""}
 ${S.ex.length ? `<h2>Tes résultats</h2><div class="list">${S.ex.slice(-8).reverse().map((x) => `<div><b>${nb(x[1])}/20</b>${esc(new Date(x[0] + "T12:00").toLocaleDateString("fr-BE", { day: "numeric", month: "long" }))} : ${x[3]} juste${s_(x[3])}, ${x[4]} fausse${s_(x[4])}, ${x[5]} abstention${s_(x[5])}</div>`).join("")}</div>` : ""}
 <p class="mut">Questions écrites à partir de synthèses du cours, pas de vraies questions du prof. Le nombre réel de questions n’est pas connu.</p></div>`, "examen");
 if (S.enc) { $("#rep").onclick = copie; $("#aba").onclick = () => { S.enc = null; sauve(); examen(); }; } else $(".opts").onclick = (e) => { const b = e.target.closest("button"); if (b) { creerExamen(+b.dataset.n); copie(); } };
}
function copie() {
 const E = S.enc; let av = false;
 const vue = () => {
  const x = E.q[E.i], n = E.q.length, vides = E.q.filter((y) => y.r === null).length;
  aff(`<div class="w"><div class="meta"><span>Question ${E.i + 1} sur ${n}</span><span id="ho"></span></div><div class="bar"><i style="width:${100 * (n - vides) / n}%"></i></div><p class="q">${esc(x.q)}</p>${code(x.c)}<div class="opts" role="group">${x.o.map((o, i) => `<button data-o="${i}" aria-pressed="${x.r === i}">${esc(o)}</button>`).join("")}</div>
  <p class="mut" id="ab">${x.r === null ? "Pas de réponse : 0 point." : "Touche à nouveau ta réponse pour t’abstenir."}</p><label class="tog"><input type="checkbox" id="he" ${x.h ? "checked" : ""}>J’hésite</label>
  <div class="row"><button id="pr" ${E.i ? "" : "disabled"}>Précédente</button>${E.i < n - 1 ? '<button class="pri" id="su">Suivante</button>' : ""}</div>
  <details ${av ? "open" : ""}><summary>Toutes les questions</summary><div class="num">${E.q.map((y, i) => `<button data-i="${i}" class="${y.r === null ? "" : "f"} ${y.h ? "h" : ""}" ${i === E.i ? 'aria-current="true"' : ""}>${i + 1}</button>`).join("")}</div><p class="mut">Plein : répondu. Souligné : tu hésites.</p></details>
  <button class="full" id="fi">Rendre ma copie</button><div id="cf" aria-live="polite"></div></div>`, "examen");
  const t = () => { const r = Math.max(0, E.max - E.s); $("#ho").textContent = `${Math.floor(r / 60)} min ${String(r % 60).padStart(2, "0")}`; if (!r) corriger(); };
  t(); const h = setInterval(() => { if (document.hidden) return; E.s++; if (E.s % 5 === 0) sauve(); t(); }, 1000); stop = () => { clearInterval(h); sauve(); };
  $(".opts").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.o; x.r = x.r === i ? null : i; sauve(); $$(".opts button").forEach((y, k) => y.setAttribute("aria-pressed", x.r === k)); $("#ab").textContent = x.r === null ? "Pas de réponse : 0 point." : "Touche à nouveau ta réponse pour t’abstenir."; };
  $("#he").onchange = (e) => { x.h = e.target.checked; sauve(); }; const va = (i) => { av = false; E.i = i; vue(); };
  $("#pr").onclick = () => va(E.i - 1); if ($("#su")) $("#su").onclick = () => va(E.i + 1); $(".num").onclick = (e) => { const b = e.target.closest("button"); if (b) va(+b.dataset.i); };
  $("#fi").onclick = () => { const v = E.q.filter((y) => y.r === null).length; $("#cf").innerHTML = `<div class="exp"><b>Rendre maintenant ?</b><p>${v ? `${v} question${s_(v)} sans réponse : ${v > 1 ? "elles compteront" : "elle comptera"} 0.` : "Tu as répondu à tout."}</p></div><button class="pri full" id="oui">Oui, corriger</button>`; $("#oui").onclick = corriger; $("#oui").scrollIntoView({ block: "nearest" }); };
 };
 const corriger = () => {
  if (S.enc !== E) return; const Q = E.q, n = Q.length, J = Q.filter((x) => x.r === x.v), A = Q.filter((x) => x.r === null), F = Q.filter((x) => x.r !== null && x.r !== x.v), H = Q.filter((x) => x.h && x.r !== null), hj = H.filter((x) => x.r === x.v).length;
  const brut = J.length - F.length / 2, no = Math.round(Math.max(0, brut) / n * 200) / 10, gh = hj - (H.length - hj) / 2;
  if (stop) { stop(); stop = null; } Q.forEach((x) => { if (CLE[x.k]) note(CLE[x.k], x.r === x.v); });
  S.ex.push([jour(), no, n, J.length, F.length, A.length, H.length, hj]); S.enc = null; sauve();
  const ligne = (x) => { const t = (CLE[x.k] || {}).th; return `<div><b>${esc(x.q)}</b>${x.r === null ? "" : `<span class="rn">Ta réponse : ${esc(x.o[x.r])}</span>`}<span class="ro">Bonne réponse : ${esc(x.o[x.v])}</span>${esc(x.e)}${t ? ` <a href="#quai-${t.id}">Quai ${t.n}</a>` : ""}</div>`; };
  aff(`<div class="w"><p class="score">${nb(no)}/20</p><h2 class="ss">${no >= 16 ? "Tu es prêt" : no >= 12 ? "Solide, encore quelques arrêts" : no >= 10 ? "Ça passe de justesse" : "On sait maintenant quoi retravailler"}</h2>
  <table class="tb"><tr><th>Justes</th><td>${J.length}</td><td>+${J.length}</td></tr><tr><th>Fausses</th><td>${F.length}</td><td>−${nb(F.length / 2)}</td></tr><tr><th>Abstentions</th><td>${A.length}</td><td>0</td></tr><tr><th>Total</th><td>sur ${n}</td><td>${nb(brut)}</td></tr></table>
  ${H.length ? `<div class="exp"><b>Quand tu hésitais</b><p>${hj} juste${s_(hj)} sur ${H.length}, soit ${gh > 0 ? "+" : ""}${nb(gh)} point${Math.abs(gh) >= 2 ? "s" : ""}. ${gh > 0 ? "Répondre t’a rapporté des points." : gh < 0 ? "S’abstenir aurait été meilleur." : "Aucun effet sur ta note."}</p></div>` : ""}
  ${F.length ? `<h2>Fausses</h2><div class="list">${F.map(ligne).join("")}</div>` : ""}${A.length ? `<h2>Sans réponse</h2><div class="list">${A.map(ligne).join("")}</div>` : ""}<div class="row"><a class="btn pri" href="#gare">Retour à la gare</a></div></div>`, "examen");
 };
 vue();
}

// ---------- carnet ----------
function carnet() {
 const f = faibles();
 aff(`${tete("Ton carnet", "Ce qui coince encore, les pièges à relire, et ta progression.")}<div class="w"><h2>Points faibles</h2>${f.length ? `<button class="pri full" id="tr">Retravailler ${Math.min(f.length, 15)} question${s_(f.length)}</button><div class="list">${f.slice(0, 15).map((q) => `<div><b>${esc(nomQ(q))}</b>Quai ${q.th.n}, ratée ${S.b[q.k].e} fois</div>`).join("")}</div>` : "<p>Rien pour l’instant. Les questions ratées arriveront ici.</p>"}
 <h2>Les ${DATA.length} pièges</h2><div class="list">${DATA.map((t) => `<a href="#quai-${t.id}" class="lb" style="--l:${t.c}"><b>${esc(t.nom)}</b>${esc(t.piege)}</a>`).join("")}</div>
 <h2>Lexique</h2><label>Chercher un terme<input type="text" id="ch" autocomplete="off" spellcheck="false"></label><dl class="lex" id="lx"></dl><button class="full" id="lq">Interroge-moi sur 15 termes</button>
 <h2>Date de l’examen</h2><label>Elle règle le programme du jour et le retour des questions<input type="date" id="da" value="${S.exam || ""}"></label>
 <h2>Ma progression</h2><p>Elle reste dans ce navigateur. Pour la passer sur un autre appareil, copie ce code et colle-le là-bas.</p><textarea id="code" aria-label="Code de progression" spellcheck="false"></textarea><div class="row"><button id="cp">Copier</button><button id="im">Charger le code collé</button></div><p id="ms" aria-live="polite"></p><button id="rz">Tout effacer</button></div>`, "carnet");
 if (f.length) $("#tr").onclick = () => serieQ(f.slice(0, 15), "Points faibles", "carnet", "carnet");
 const lx = () => { const v = $("#ch").value.trim().toLowerCase(), l = v ? LEX.filter((x) => (x[0] + " " + x[1]).toLowerCase().includes(v)).slice(0, 12) : []; $("#lx").innerHTML = l.map((x) => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join("") || (v ? "<p>Aucun terme trouvé.</p>" : ""); }; $("#ch").oninput = lx;
 $("#lq").onclick = () => serieQ(choisir(LEXQ, 15), "Lexique", "carnet", "carnet");
 $("#da").onchange = (e) => { S.exam = DATE.test(e.target.value) ? e.target.value : null; S.jr = null; sauve(); code_(); $("#ms").textContent = "Date enregistrée."; };
 const c = $("#code"), m = $("#ms"), code_ = () => (c.value = btoa(unescape(encodeURIComponent(JSON.stringify(S))))); code_();
 $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(c.value); m.textContent = "Code copié."; } catch (e) { c.select(); m.textContent = "Sélectionné : copie-le à la main."; } };
 $("#im").onclick = () => { let x = null; try { x = JSON.parse(decodeURIComponent(escape(atob(c.value.trim())))); } catch (e) { /* message plus bas */ }
  if (x && x.v === 1 && !x.b && DATE.test(x.exam)) { S.exam = x.exam; S.jr = null; sauve(); carnet(); $("#ms").textContent = "Date d’examen chargée. Ta progression n’a pas changé."; $("#ms").scrollIntoView({ block: "center" }); return; }
  x = bon(x); if (!x) { m.textContent = "Ce code n’est pas valable. Copie-le en entier, sans espace."; return; }
  S = x; sauve(); carnet(); $("#ms").textContent = "Progression chargée."; $("#ms").scrollIntoView({ block: "center" }); };
 $("#rz").onclick = (e) => { if (e.target.dataset.s) { const d = S.exam; S = neuf(); S.exam = d; sauve(); carnet(); } else { e.target.dataset.s = 1; e.target.textContent = "Touche encore pour effacer toute ta progression"; } };
}
function route() {
 const h = decodeURIComponent(location.hash.slice(1)) || "gare", k = h.indexOf("-"), a = k < 0 ? h : h.slice(0, k), b = k < 0 ? "" : h.slice(k + 1), t = TH[b];
 if (a === "quai" && t) return quai(t); if (a === "enquete" && t) return enquete(t);
 if (a === "entrainement" && t) return serieQ(choisir(t.q, 10), "Entraînement", "quai-" + t.id, "gare", t.c);
 if (a === "cartes" && t) return serieQ(mel([...t.q.filter((q) => q.t === "carte"), ...LEXQ.filter((q) => q.th === t)]), "Cartes", "quai-" + t.id, "gare", t.c);
 if (a === "revoir") { const l = choisir(dues(), 20); return l.length ? serieQ(l, "Révisions", "gare", "gare") : (location.hash = "gare"); }
 if (a === "defi") return defi(); if (a === "labo") return labo(b); if (a === "examen") return examen(); if (a === "carnet") return carnet(); gare();
}
addEventListener("hashchange", route); route();
if ("serviceWorker" in navigator && location.protocol === "https:" && location.hostname.endsWith("github.io")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
