// Labos à manipuler. Chaque labo : nom, theme (chapitre), txt (consigne), monter(element).
const LABS = {};
const puces = (id, l, on) => `<div class="chips" id="${id}">${l.map((x, i) => `<button data-i="${i}" aria-pressed="${i === on}">${x}</button>`).join("")}</div>`;
const choixPuces = (r, id, f) => { r.querySelector("#" + id).onclick = (e) => { const b = e.target.closest("button"); if (!b) return; r.querySelectorAll(`#${id} button`).forEach((x) => x.setAttribute("aria-pressed", x === b)); f(+b.dataset.i); }; };
const bascule = (id, t, on) => `<label class="tog"><input type="checkbox" id="${id}" ${on ? "checked" : ""}>${t}</label>`;

LABS.dr = { nom: "L’élection du DR", theme: "ospf", txt: "Éteins et rallume des routeurs, change leurs priorités, et regarde qui devient DR.",
 monter(r) {
  const R = [["R1", "1.1.1.1"], ["R2", "2.2.2.2"], ["R3", "3.3.3.3"], ["R4", "4.4.4.4"]].map(([n, id]) => ({ n, id, p: 1, on: true }));
  let dr = null, bdr = null, msg = "";
  const mieux = (sauf) => R.filter((x) => x.on && x.p > 0 && !sauf.includes(x)).sort((a, b) => b.p - a.p || b.id.localeCompare(a.id))[0] || null;
  const elire = () => { dr = mieux([]); bdr = mieux([dr]); };
  const role = (x) => !x.on ? "éteint" : x === dr ? "DR" : x === bdr ? "BDR" : "DROTHER";
  const d = () => {
   r.innerHTML = `<div class="lignes">${R.map((x, i) => `<div class="rt ${role(x)}"><b>${x.n}</b><small>RID ${x.id}</small><label>Priorité <select data-p="${i}">${[0, 1, 100, 255].map((v) => `<option ${v === x.p ? "selected" : ""}>${v}</option>`).join("")}</select></label><strong>${role(x)}</strong><button data-o="${i}">${x.on ? "Éteindre" : "Allumer"}</button></div>`).join("")}</div><p class="out" aria-live="polite">${msg}</p><button class="pri full" data-z>Redémarrer OSPF partout</button>`;
  };
  r.onchange = (e) => { const s = e.target.closest("select"); if (!s) return; const x = R[+s.dataset.p]; x.p = +s.value; msg = `Priorité de ${x.n} : ${x.p}. Les rôles ne bougent pas : l’élection est non préemptive. Redémarre OSPF pour voter à nouveau.`; d(); };
  r.onclick = (e) => {
   const b = e.target.closest("button"); if (!b) return;
   if (b.dataset.z !== undefined) { elire(); msg = dr ? `Nouvelle élection : ${dr.n} est DR${bdr ? `, ${bdr.n} est BDR` : ""}. D’abord la priorité, puis le Router ID.` : "Aucun DR : personne n’a une priorité supérieure à 0."; return d(); }
   const x = R[+b.dataset.o]; x.on = !x.on;
   if (!x.on) {
    if (x === dr) { dr = bdr; bdr = dr ? mieux([dr]) : null; if (!dr) dr = mieux([]); msg = dr ? `${x.n} était DR. Le BDR ${dr.n} prend sa place${bdr ? `, et ${bdr.n} est élu BDR` : ""}.` : "Plus de DR."; }
    else if (x === bdr) { bdr = mieux([dr]); msg = `${x.n} était BDR. ${bdr ? bdr.n + " est élu BDR." : "Plus de BDR."}`; }
    else msg = `${x.n} n’était ni DR ni BDR : rien ne change.`;
   } else if (!dr) { dr = mieux([]); bdr = mieux([dr]); msg = `${x.n} arrive. Il n’y avait pas de DR : on élit.`; }
   else if (!bdr && x.p > 0) { bdr = x; msg = `${x.n} arrive et prend la place libre de BDR.`; }
   else msg = `${x.n} arrive et devient DROTHER, même s’il est mieux classé : pas de préemption.`;
   d();
  };
  elire(); msg = "Priorités égales : le plus haut Router ID gagne, donc R4."; d();
 } };

LABS.cout = { nom: "Le chemin le moins cher", theme: "ospfconf", txt: "Change le type des liens et la référence. OSPF prend le total le plus bas.",
 monter(r) {
  const T = [["Série 1,544 Mb/s", 1.544], ["Ethernet 10 Mb/s", 10], ["FastEthernet", 100], ["GigE", 1000], ["10 GigE", 10000]], F = [100, 1000, 10000]; let L = [2, 3, 4], ref = 0;
  const sel = (i, n) => `<label>${n}<select data-l="${i}">${T.map((t, k) => `<option value="${k}" ${k === L[i] ? "selected" : ""}>${t[0]}</option>`).join("")}</select></label>`;
  r.innerHTML = `<b>Bande passante de référence</b>${puces("c-r", ["100 Mb/s", "1 000", "10 000"], 0)}<svg viewBox="0 0 640 300" role="img" aria-label="Trois routeurs en triangle"></svg><p class="out" aria-live="polite"></p><div class="sels">${sel(0, "R1 vers R3, direct")}${sel(1, "R1 vers R2")}${sel(2, "R2 vers R3")}</div>`;
  const d = () => {
   const c = L.map((k) => Math.max(1, Math.floor(F[ref] / T[k][1]))), a = c[0], b = c[1] + c[2];
   const li = (x1, y1, x2, y2, on, t, tx, ty) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? "var(--c)" : "var(--line)"}" stroke-width="${on ? 14 : 8}" stroke-linecap="round"/><text x="${tx}" y="${ty}" text-anchor="middle" class="t2">${t}</text>`;
   const no = (x, y, t) => `<circle cx="${x}" cy="${y}" r="38" fill="var(--ink)"/><text x="${x}" y="${y + 10}" text-anchor="middle" class="t1">${t}</text>`;
   r.querySelector("svg").innerHTML = li(80, 220, 560, 220, a <= b, "coût " + a, 320, 270) + li(80, 220, 320, 60, b <= a, "coût " + c[1], 150, 120) + li(320, 60, 560, 220, b <= a, "coût " + c[2], 490, 120) + no(80, 220, "R1") + no(320, 60, "R2") + no(560, 220, "R3");
   r.querySelector(".out").textContent = `Direct : ${a}. Par R2 : ${c[1]} + ${c[2]} = ${b}. ` + (a === b ? "Égalité : OSPF garde les deux chemins." : a < b ? "OSPF prend le lien direct." : "OSPF passe par R2.") + (ref === 0 && L.filter((k) => k > 1).length === 3 ? " Avec 100 Mb/s de référence, tous ces liens coûtent 1 : augmente la référence." : "");
  };
  choixPuces(r, "c-r", (i) => { ref = i; d(); }); r.addEventListener("change", (e) => { if (e.target.dataset.l) { L[+e.target.dataset.l] = +e.target.value; d(); } }); d();
 } };

LABS.wildcard = { nom: "Le wildcard bit par bit", theme: "acl", txt: "Touche un bit du wildcard. 0 : on vérifie. 1 : on ignore. Les cases colorées sont les adresses visées.",
 monter(r) {
  let w = 63, a = 64;
  r.innerHTML = `<label>Dernier octet de l’adresse : <b id="w-a"></b><input type="range" id="w-r" min="0" max="255" value="64"></label><div class="bitrow" id="w-l"></div><div class="grille" aria-hidden="true"></div><p class="out" aria-live="polite"></p><div class="chips">${[[64, 63, "Un quart"], [0, 255, "Tout le /24"], [10, 0, "Un hôte"], [64, 191, "2e et 4e quarts"], [0, 254, "Adresses paires"]].map((x) => `<button data-a="${x[0]}" data-w="${x[1]}">${x[2]}</button>`).join("")}</div>`;
  const d = () => {
   const V = [128, 64, 32, 16, 8, 4, 2, 1], ok = (n) => ((n ^ a) & ~w & 255) === 0, l = [...Array(256).keys()].filter(ok);
   r.querySelector("#w-a").textContent = a; r.querySelector("#w-r").value = a;
   r.querySelector("#w-l").innerHTML = V.map((v) => `<button data-v="${v}" class="${w & v ? "ig" : ""}" aria-label="Bit ${v} : ${w & v ? "ignoré" : "vérifié"}"><small>${v}</small>${w & v ? 1 : 0}<small>${w & v ? "ignoré" : "doit = " + (a & v ? 1 : 0)}</small></button>`).join("");
   r.querySelector(".grille").innerHTML = [...Array(256).keys()].map((n) => `<i class="${ok(n) ? "d" : ""}"></i>`).join("");
   const suite = l[l.length - 1] - l[0] + 1 === l.length;
   r.querySelector(".out").textContent = `192.168.1.${a} 0.0.0.${w} : ` + (l.length === 1 ? `une seule adresse, .${l[0]}.` : `${l.length} adresses, ` + (suite ? `de .${l[0]} à .${l[l.length - 1]}.` : "en plusieurs morceaux."));
  };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.v) w ^= +b.dataset.v; else { a = +b.dataset.a; w = +b.dataset.w; } d(); };
  r.querySelector("#w-r").oninput = (e) => { a = +e.target.value; d(); }; d();
 } };

LABS.acl = { nom: "Le paquet face à l’ACL", theme: "aclconf", txt: "Change l’ordre des lignes ou retire-en une. Le sort de chaque paquet change tout de suite.",
 monter(r) {
  const L = [
   { t: "permit tcp host 192.168.1.7 host 10.0.0.9 eq 80", f: (p) => p.s === "192.168.1.7" && p.d === "10.0.0.9" && p.p === "HTTP", a: 1 },
   { t: "deny tcp 192.168.1.0 0.0.0.255 host 10.0.0.9 eq 80", f: (p) => p.s.startsWith("192.168.1.") && p.d === "10.0.0.9" && p.p === "HTTP", a: 0 },
   { t: "permit ip any any", f: () => true, a: 1 }].map((x) => ({ ...x, on: true }));
  const P = [{ s: "192.168.1.7", d: "10.0.0.9", p: "HTTP" }, { s: "192.168.1.50", d: "10.0.0.9", p: "HTTP" }, { s: "192.168.1.50", d: "10.0.0.9", p: "SSH" }, { s: "172.16.2.2", d: "10.0.0.9", p: "HTTP" }];
  const d = () => {
   const act = L.filter((x) => x.on);
   r.innerHTML = `<ol class="acl">${L.map((x, i) => `<li class="${x.on ? "" : "off"}"><code>${x.t}</code><span><button data-h="${i}" ${i ? "" : "disabled"} aria-label="Monter la ligne ${i + 1}">↑</button><button data-b="${i}" ${i < 2 ? "" : "disabled"} aria-label="Descendre la ligne ${i + 1}">↓</button><button data-x="${i}">${x.on ? "Retirer" : "Remettre"}</button></span></li>`).join("")}<li class="impl"><code>deny any (implicite, invisible)</code></li></ol><div class="paq" aria-live="polite">${P.map((p) => { const k = act.findIndex((x) => x.f(p)), ok = k >= 0 && act[k].a; return `<div class="${ok ? "good" : "bad"}"><b>${p.s}, ${p.p}</b>${ok ? "Passe" : "Bloqué"} : ${k < 0 ? "deny implicite" : "ligne " + (L.indexOf(act[k]) + 1)}</div>`; }).join("")}</div>`;
  };
  r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const m = b.dataset; if (m.x) L[+m.x].on = !L[+m.x].on; else { const i = +(m.h || m.b), j = m.h ? i - 1 : i + 1; [L[i], L[j]] = [L[j], L[i]]; } d(); }; d();
 } };

LABS.nat = { nom: "La table NAT en direct", theme: "nat", txt: "Fais sortir les PC et regarde la table se remplir. Compare les trois modes.",
 monter(r) {
  const PC = ["192.168.1.10", "192.168.1.11", "192.168.1.12"], PUB = ["203.0.113.5", "203.0.113.6"]; let m = 2, T = [], msg = "";
  r.innerHTML = `${puces("n-m", ["Statique", "Dynamique", "PAT"], 2)}<div class="row">${PC.map((p, i) => `<button data-s="${i}">Le PC .${10 + i} sort</button>`).join("")}</div><div class="row"><button data-e>Internet appelle le PC .10</button><button data-z>Vider la table</button></div><div class="scroll" tabindex="0"><table class="tb"></table></div><p class="out" aria-live="polite"></p>`;
  const zero = () => { T = m === 0 ? [[PUB[0], PC[0], true]] : []; msg = ["Statique : l’entrée est là avant tout trafic.", "Dynamique : un pool de 2 adresses pour 3 PC.", "PAT : une seule adresse publique. Tous les PC utilisent le port source 1500."][m]; };
  const d = () => { r.querySelector("table").innerHTML = `<tr><th>Inside global</th><th>Inside local</th></tr>` + (T.length ? T.map((x) => `<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join("") : `<tr><td colspan="2">Table vide</td></tr>`); r.querySelector(".out").textContent = msg; };
  choixPuces(r, "n-m", (i) => { m = i; zero(); d(); });
  r.addEventListener("click", (e) => {
   const b = e.target.closest("button"); if (!b || b.closest("#n-m")) return;
   if (b.dataset.z !== undefined) { zero(); if (m === 0) msg = "L’entrée statique reste : clear ne l’efface pas."; else msg = "Table vidée."; }
   else if (b.dataset.e !== undefined) msg = m === 0 ? `Ça marche : ${PUB[0]} mène toujours à ${PC[0]}.` : "Échec : aucune correspondance fixe. Dehors, on ne peut pas ouvrir la connexion.";
   else { const i = +b.dataset.s, p = PC[i], la = T.find((x) => x[1].startsWith(p));
    if (la) msg = `Le PC .${10 + i} a déjà une entrée : il la réutilise.`;
    else if (m === 0) msg = "Aucune règle statique pour ce PC : il n’est pas traduit.";
    else if (m === 1) { const l = PUB.find((q) => !T.some((x) => x[0] === q)); if (l) { T.push([l, p]); msg = `Le PC .${10 + i} reçoit ${l}, pour lui seul.`; } else msg = "Pool épuisé : ce PC est bloqué. Il faudrait overload."; }
    else { let po = 1500; while (T.some((x) => x[0].endsWith(":" + po))) po++; T.push([`${PUB[0]}:${po}`, `${p}:1500`]); msg = po === 1500 ? "Le port 1500 est libre : le routeur le garde." : `Le port est déjà pris : le routeur utilise ${po}. C’est ce port qui dira à qui rendre la réponse.`; } }
   d(); });
  zero(); d();
 } };

LABS.syslog = { nom: "Le filtre Syslog", theme: "snmp", txt: "Déplace le niveau. Seuls les messages colorés partent vers le serveur.",
 monter(r) {
  const N = [["Emergency", "Système inutilisable"], ["Alert", "Action immédiate requise"], ["Critical", "Condition critique"], ["Error", "%LINK-3-UPDOWN : une interface tombe"], ["Warning", "Avertissement"], ["Notification", "%SYS-5-CONFIG_I : configuration modifiée"], ["Informational", "Simple information"], ["Debugging", "Sortie d’un debug"]];
  r.innerHTML = `<label>logging trap <b id="s-n"></b><input type="range" id="s-r" min="0" max="7" value="4"></label><p class="out" aria-live="polite"></p><div class="paq sys"></div>`;
  const d = () => { const n = +r.querySelector("#s-r").value; r.querySelector("#s-n").textContent = `${n} (${N[n][0]})`; r.querySelector(".sys").innerHTML = N.map((x, i) => `<div class="${i <= n ? "good" : "off"}"><b>${i} ${x[0]}</b>${x[1]}</div>`).join(""); r.querySelector(".out").textContent = n === 0 ? "Seulement le niveau 0 : tu ne sais presque rien." : n === 7 ? "Tout part, même le débogage : attention au volume." : `Niveaux 0 à ${n} envoyés. Les niveaux ${n + 1} à 7 restent sur le routeur.`; };
  r.querySelector("#s-r").oninput = d; d();
 } };

LABS.dora = { nom: "DHCP derrière un routeur", theme: "dhcp4", txt: "Déplace le serveur, ajoute le relais, puis avance message par message.",
 monter(r) {
  let i = 0;
  r.innerHTML = `${bascule("d-l", "Le serveur est sur un autre réseau", true)}${bascule("d-r", "ip helper-address sur l’interface côté clients", false)}<ol class="fil" aria-live="polite"></ol><p class="out" aria-live="polite"></p><div class="row"><button class="pri" data-n>Message suivant</button><button data-z>Recommencer</button></div>`;
  const loin = r.querySelector("#d-l"), rel = r.querySelector("#d-r");
  const S = () => !loin.checked ? [["Discover", "Client, en broadcast : « Y a-t-il un serveur ? »"], ["Offer", "Serveur : « Je te propose 192.168.1.11 »"], ["Request", "Client : « Je la prends »"], ["Acknowledge", "Serveur : « Confirmé »"]]
   : !rel.checked ? [["Discover", "Client, en broadcast : « Y a-t-il un serveur ? »"], ["Arrêt", "Le routeur ne transmet pas les broadcasts. Le serveur n’entend rien."], ["APIPA", "Le client se donne une adresse 169.254.x.x"]]
   : [["Discover", "Client, en broadcast, jusqu’au routeur"], ["Relais", "Le routeur l’envoie au serveur en unicast, avec giaddr = 192.168.1.1"], ["Offer", "Le serveur choisit le pool de 192.168.1.0 et répond au relais, qui transmet"], ["Request", "Client : « Je la prends », relayé aussi"], ["Acknowledge", "Serveur : « Confirmé », relayé aussi"]];
  const d = () => { const s = S(); rel.disabled = !loin.checked; r.querySelector(".fil").innerHTML = s.slice(0, i).map((x) => `<li class="${/Arrêt|APIPA/.test(x[0]) ? "bad" : ""}"><b>${x[0]}</b>${x[1]}</li>`).join(""); r.querySelector("[data-n]").disabled = i >= s.length; r.querySelector(".out").textContent = i < s.length ? (i ? "" : "Le client démarre, sans adresse.") : s.length === 3 ? "Échec. Active le relais et recommence." : "Le client a une adresse, un masque, une passerelle et un DNS."; };
  r.querySelector("[data-n]").onclick = () => { i++; d(); }; r.querySelector("[data-z]").onclick = () => { i = 0; d(); }; loin.onchange = rel.onchange = () => { i = 0; d(); }; d();
 } };

LABS.ra = { nom: "Les drapeaux A, O et M", theme: "ipv6", txt: "Active les drapeaux du RA et regarde d’où l’hôte tire chaque information.",
 monter(r) {
  r.innerHTML = `${bascule("f-a", "A : construis ton adresse toi-même", true)}${bascule("f-o", "O : le reste est chez le serveur", false)}${bascule("f-m", "M : ton adresse est chez le serveur", false)}<table class="tb"></table><p class="out" aria-live="polite"></p>`;
  const v = (x) => r.querySelector("#f-" + x).checked;
  const d = () => { const A = v("a"), O = v("o"), M = v("m");
   const ad = A && M ? "SLAAC ET serveur : deux adresses" : M ? "Serveur DHCPv6" : A ? "SLAAC, avec le préfixe du RA" : "Aucune globale, seulement FE80";
   r.querySelector("table").innerHTML = [["Adresse", ad], ["DNS et le reste", O || M ? "Serveur DHCPv6" : "RA"], ["Passerelle", "RA (link-local du routeur), toujours"], ["Trace chez le serveur", M ? "Oui" : "Non"]].map((x) => `<tr><th>${x[0]}</th><td>${x[1]}</td></tr>`).join("");
   r.querySelector(".out").textContent = A && !O && !M ? "SLAAC seul." : A && O && !M ? "DHCPv6 sans état (stateless)." : !A && M ? "DHCPv6 avec état (stateful)." + (O ? " O est inutile ici : le serveur donne déjà tout." : "") : A && M ? "Le piège classique : A est resté à 1. Ajoute no autoconfig." : "Rien ne donne d’adresse globale à l’hôte."; };
  r.onchange = d; d();
 } };

LABS.eui = { nom: "Fabriquer un EUI-64", theme: "ipv6", txt: "Tape une adresse MAC. Chaque étape se met à jour.",
 monter(r) {
  r.innerHTML = `<label>Adresse MAC<input type="text" id="u-m" value="00:11:22:33:44:55" maxlength="17" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><ol class="fil"></ol><p class="out" aria-live="polite"></p>`;
  const d = () => { const h = r.querySelector("#u-m").value.replace(/[^0-9a-f]/gi, "").toUpperCase(), f = r.querySelector(".fil"), o = r.querySelector(".out"); if (h.length !== 12) { f.innerHTML = ""; o.textContent = `Il faut 12 chiffres hexadécimaux (tu en as ${h.length}).`; return; }
   const b = h.match(/../g), x = parseInt(b[0], 16), bin = x.toString(2).padStart(8, "0"), y = x ^ 2, B = y.toString(2).padStart(8, "0"), n = y.toString(16).padStart(2, "0").toUpperCase();
   const mk = (s) => `<code>${s.slice(0, 6)}<mark>${s[6]}</mark>${s[7]}</code>`;
   f.innerHTML = `<li><b>Couper en deux</b><code>${b.slice(0, 3).join(" ")}</code> et <code>${b.slice(3).join(" ")}</code></li><li><b>Glisser FFFE au milieu</b><code>${b.slice(0, 3).join(" ")} <mark>FF FE</mark> ${b.slice(3).join(" ")}</code></li><li><b>Inverser le 7e bit de ${b[0]}</b>${mk(bin)} devient ${mk(B)}, soit <code>${n}</code></li>`;
   o.textContent = `Identifiant : ${n + b[1]}:${b[2]}FF:FE${b[3]}:${b[4] + b[5]}`; };
  r.querySelector("#u-m").oninput = d; d();
 } };

LABS.canaux = { nom: "Trois bornes, un seul air", theme: "wifisec", txt: "Place les trois bornes sur des canaux qui ne se gênent pas.",
 monter(r) {
  const V = [3, 4, 9], K = ["#1f6fb2", "#c4472b", "#2c7d4f"], N = ["Borne A", "Borne B", "Borne C"];
  r.innerHTML = `<svg viewBox="0 0 680 250" role="img" aria-label="Spectre de 2,4 GHz avec les trois bornes"></svg><p class="out" aria-live="polite"></p>${V.map((v, i) => `<label>${N[i]} : canal <b id="k${i}"></b><input type="range" data-k="${i}" min="1" max="13" value="${v}"></label>`).join("")}`;
  const X = (c) => 65 + (c - 1) * 45.8, L = 2.2 * 45.8;
  const d = () => {
   const ch = [[0, 1], [0, 2], [1, 2]].filter(([a, b]) => Math.abs(V[a] - V[b]) < 5), g = new Set(ch.flat());
   r.querySelector("svg").innerHTML = V.map((c, i) => `<path d="M${X(c) - L} 200C${X(c) - L * .75} ${70 + i * 12} ${X(c) + L * .75} ${70 + i * 12} ${X(c) + L} 200Z" fill="${K[i]}" fill-opacity=".45" stroke="${K[i]}" stroke-width="4"/><text x="${X(c)}" y="${82 + i * 12 - 6}" text-anchor="middle" class="t2">${"ABC"[i]}</text>`).join("") + `<line x1="0" x2="680" y1="200" y2="200" stroke="var(--ink)" stroke-width="3"/>` + [...Array(13)].map((_, i) => `<text x="${X(i + 1)}" y="234" text-anchor="middle" class="t2">${i + 1}</text>`).join("");
   V.forEach((v, i) => (r.querySelector("#k" + i).textContent = v));
   r.querySelector(".out").textContent = ch.length ? `Interférence : ${ch.map(([a, b]) => "ABC"[a] + " et " + "ABC"[b] + (V[a] === V[b] ? " partagent le même canal" : " se chevauchent")).join(", ")}. Il faut 5 canaux d’écart.` : V.slice().sort((a, b) => a - b).join() === "1,6,11" ? "Parfait : 1, 6 et 11, le trio à retenir." : "Aucun chevauchement. Dans le cours, le trio à retenir est 1, 6 et 11.";
  };
  r.addEventListener("input", (e) => { if (e.target.dataset.k) { V[+e.target.dataset.k] = +e.target.value; d(); } }); d();
 } };
