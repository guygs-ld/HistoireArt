// Histoire de l'art : l'application. Les textes sont dans data.js.
{
const $ = (s, r = document) => r.querySelector(s);
const vue = n => $(`[data-vue=${n}]`);
const MV = Object.fromEntries(MOUVEMENTS.map(m => [m.id, m]));
const PT = Object.fromEntries(PEINTRES.map(p => [p.id, Object.assign(p, SUITE[p.id])]));
// Les peintres dans l'ordre de la frise
const ORDRE = MOUVEMENTS.flatMap(m => PEINTRES.filter(p => p.mv === m.id));
const court = p => p.court || p.nom;
const mur = m => `--m:${m.mur};--t:${m.c ? '#19141b' : '#fff'}`;
const debut = m => m.d.match(/\d{4}/)[0];
const cover = p => p.o.find(o => o[0])?.[0];
// Tous les tableaux avec image, à plat
const inventaire = () => ORDRE.flatMap(p => p.o.filter(o => o[0]).map(o => ({ k: o[0], titre: o[1], date: o[2], lieu: o[3], voir: o[4], p })));
let TOILES = inventaire();
const URLS = {}; // images ajoutées par toi, gardées dans ce navigateur
const fichier = k => `img${IMAGES[k][4] || ''}/${k}`; // le 5e champ de IMAGES est le numéro du dossier
const grande = k => URLS[k] || `${fichier(k)}.webp`;
const minus = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const hasard = n => Math.floor(Math.random() * n);
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = hasard(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---- Mémoire de cet appareil : série de jours, record ---- */
let mem = { serie: 0, dernier: 0, record: 0 };
try { mem = { ...mem, ...JSON.parse(localStorage.getItem('histoire-art') || '{}') }; } catch { }
const garde = () => { try { localStorage.setItem('histoire-art', JSON.stringify(mem)); } catch { } };

/* ---- Images : vignette légère d'abord, grande version seulement si l'écran en a besoin ---- */
function img(k, sizes, { vite, alt = '', cls = '' } = {}) {
  const [w, h, sw, c] = IMAGES[k];
  const src = URLS[k] ? `src="${URLS[k]}"` : `src="${fichier(k)}-s.webp" srcset="${fichier(k)}-s.webp ${sw}w, ${fichier(k)}.webp ${w}w" sizes="${sizes}"`;
  return `<img ${src} width="${w}" height="${h}" alt="${alt}" style="background:${c}" class="${cls}" decoding="async" ${vite ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}
const attr = s => s.replace(/"/g, '&quot;');
const cadre = (k, sizes, o) => { const t = TOILES.find(t => t.k === k); return `<button class="cadre" data-zoom="${k}" aria-label="Agrandir ${attr(t.titre)}">${img(k, sizes, { ...o, alt: attr(`${t.titre}, ${t.p.nom}`) })}</button>`; };
const cartel = k => { const t = TOILES.find(t => t.k === k); return `<p class="cartel"><b>${t.titre}</b>, ${t.date}<br>${t.lieu}</p>`; };

function vignette(p) {
  const c = cover(p), k = c || null, r = k ? Math.min(1.5, Math.max(.6, IMAGES[k][0] / IMAGES[k][1])) : .8;
  const H = innerWidth > 760 ? 236 : 216, w = Math.max(150, Math.round(r * H));
  return `<a class="vign" data-p="${p.id}" href="#peintre-${p.id}" style="width:${w}px"><i class="${k ? '' : 'case'}" ${k ? `style="background:${IMAGES[k][3]}"` : ''}>${k ? img(k, w + 'px') : ''}</i><b>${court(p)}</b><small>${p.hook}</small></a>`;
}

/* ---- Par jour : même carte pour tout le monde, change à minuit (heure locale). L'ordre ci-dessous démarre le 28 décembre 2026 puis recommence avec un autre tableau et une autre anecdote. ---- */
const DUJOUR = 'van-gogh vermeer hokusai leonard klimt burne-jones magritte franz-marc caravage monet braque bruegel kirchner matisse pissarro michel-ange picasso dufy turner beardsley botticelli simone-martini dali toulouse-lautrec invader rembrandt klee munch signac vigee-le-brun kandinsky tintoret kahlo constable van-eyck fra-angelico degas goya utamaro hopper daumier arcimboldo hiroshige seurat raphael vuillard mondrian miro delacroix cranach warhol velazquez cross rousseau soutine durer mitchell manet chagall hals artemisia duccio modigliani van-der-weyden fragonard cezanne bellows banksy derain bosch steinlen renoir friedrich memling pollock max-ernst mucha rossetti titien malevitch lichtenstein courbet leyster duchamp bronzino holbein gauguin cassatt rubens boucher basquiat rosa-bonheur schiele morisot labille-guiard giotto rockwell rothko la-tour gericault wood hockney david haring caillebotte delaunay greco millais watteau gris de-kooning ingres utrillo millet'.split(' ').map(i => PT[i]);
const num = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const carte = n => { const N = DUJOUR.length, i = n - 20815, p = DUJOUR[((i % N) + N) % N], tour = Math.max(0, Math.floor(i / N)); return { p, tour }; };
const jourTxt = (d, o) => { const s = d.toLocaleDateString('fr-FR', o); return s[0].toUpperCase() + s.slice(1); };
const mini = (p, t) => { const k = cover(p); return k ? `<i style="--c:${IMAGES[k][3]}">${img(k, t)}</i>` : `<i class="case" style="${mur(MV[p.mv])}"></i>`; };
let recul = 0;
function jour() {
  const auj = new Date(), d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - recul), n = num(d);
  const { p, tour } = carte(n), m = MV[p.mv];
  const ks = p.o.filter(o => o[0]).map(o => o[0]); if (!ks.length && p.cover) ks.push(p.cover);
  const k = ks.length ? ks[tour % ks.length] : null, o = p.o[tour % p.o.length], k2 = ks.length > 1 ? ks[(tour + 1) % ks.length] : null;
  const t2 = k2 && TOILES.find(t => t.k === k2);
  if (!recul) {
    if (mem.dernier !== n) { mem.serie = mem.dernier === n - 1 ? mem.serie + 1 : 1; mem.dernier = n; garde(); }
  }
  const quand = recul ? '' : mem.serie > 1 ? ` · ${mem.serie} jours de suite` : '';
  const jourDe = r => { const q = carte(num(auj) - r).p; return `<li><a href="#jour" data-recul="${r}"${r === recul ? ' aria-current="date"' : ''}>${mini(q, '(max-width:760px) 30vw, 200px')}<b>${court(q)}</b><small>${r ? 'Hier' : "Aujourd'hui"}</small></a></li>`; };
  const dem = carte(num(auj) + 1).p;
  vue('jour').innerHTML = `
  <div class="mur jour" style="${mur(m)}"><div class="in">
    <figure><div>${k ? cadre(k, '(max-width:760px) 92vw, 600px', { vite: 1 }) + cartel(k) : vide(p, o) + legende(p, o)}</div></figure>
    <div><p class="date">${jourTxt(d, { weekday: 'long', day: 'numeric', month: 'long' })}${quand}</p>
      <h1>${p.nom}</h1><p class="hook">${p.hook}</p>
      <p class="meta">${p.vie} · ${p.pays} · <a href="#mouvement-${m.id}">${m.nom}</a></p>
      <p class="bio">${p.bio}</p>
      <div class="sais"><h2>Le savais-tu ?</h2><p>${p.anecdotes[tour % p.anecdotes.length]}</p></div>
      <div class="acts"><a class="btn plein" href="#peintre-${p.id}">Voir sa fiche</a></div>
    </div></div></div>
  ${!k ? `<div class="in" style="padding-top:clamp(26px,4vw,48px)"><h2 style="font-size:22px;margin-bottom:6px">À quoi ressemble ce tableau</h2><p style="max-width:62ch">${o[4]}</p></div>` : t2 ? `<div class="in second"><div>${cadre(k2, '(max-width:760px) 92vw, 460px')}</div><div><h2>À voir aussi</h2><p><b>${t2.titre}</b>, ${t2.date}. ${t2.lieu}.</p><p style="margin-top:10px">${t2.voir}</p></div></div>` : ''}
  ${vie(p)}
  <div class="in sem"><h2>Hier, aujourd'hui, demain</h2><ul>${jourDe(1)}${jourDe(0)}<li><div class="flou">${mini(dem, '60px')}<b>Une idée ?</b><small>Demain</small></div></li></ul></div>`;
}

/* ---- Frise ---- */
// Un seul peintre dans la salle : on accroche aussi ses autres tableaux
function rang(m) {
  const ps = ORDRE.filter(p => p.mv === m.id);
  return ps.map(vignette).join('') + (ps.length > 1 ? '' : ps[0].o.slice(1).filter(o => o[0]).map(o => { const [w, h, , c] = IMAGES[o[0]], l = Math.round(Math.min(1.5, w / h) * (innerWidth > 760 ? 236 : 216)); return `<a class="vign" href="#peintre-${ps[0].id}" style="width:${l}px"><i style="background:${c}">${img(o[0], l + 'px')}</i><b>${o[1]}</b><small>${o[2]}</small></a>`; }).join(''));
}
let friseFaite;
function frise() {
  if (friseFaite) return; friseFaite = 1;
  vue('frise').innerHTML = `
  <div class="in tete"><h1>Sept siècles de peinture</h1><p>Chaque couleur est une salle du musée. Fais défiler, ouvre un tableau.</p></div>
  <nav class="ruban" aria-label="Aller à un mouvement"><div>${MOUVEMENTS.map(m => `<a href="#frise" data-saut="${m.id}" style="${mur(m)}" aria-label="${m.nom}, ${m.d}"><em style="font-style:normal"><span>${m.nom} </span>${debut(m)}</em></a>`).join('')}</div></nav>
  ${MOUVEMENTS.map(m => `<div class="mur salle" data-salle="${m.id}" style="${mur(m)}"><div class="in"><div><p class="d">${m.d}</p><h2>${m.nom}</h2><p class="b">${m.bref}</p><a class="btn" href="#mouvement-${m.id}">Le reconnaître</a></div><div class="rang">${rang(m)}</div></div></div>`).join('')}`;
  const liens = Object.fromEntries([...vue('frise').querySelectorAll('[data-saut]')].map(a => [a.dataset.saut, a]));
  const bande = $('.ruban div');
  const oeil = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    bande.querySelector('.on')?.classList.remove('on');
    const a = liens[e.target.dataset.salle]; a.classList.add('on');
    bande.scrollTo({ left: a.offsetLeft - bande.offsetLeft - bande.clientWidth / 2 + a.offsetWidth / 2 });
  }), { rootMargin: '-35% 0px -60%' });
  vue('frise').querySelectorAll('.salle').forEach(s => oeil.observe(s));
}

/* ---- Galerie ---- */
const EPOQUES = [['Tout', 0, 3000], ['Avant 1500', 0, 1500], ['XVIe', 1500, 1600], ['XVIIe', 1600, 1700], ['XVIIIe', 1700, 1800], ['XIXe', 1800, 1900], ['XXe', 1900, 2000]];
let ep = 0, cherche = '', galerie = TOILES;
function mosaique() {
  const [, a, b] = EPOQUES[ep], mots = minus(cherche).split(/\s+/).filter(Boolean);
  galerie = TOILES.filter(t => { const an = +t.date.match(/\d{4}/)[0]; return an >= a && an < b && mots.every(w => (t.cle ||= minus([t.titre, t.p.nom, t.lieu, t.date, MV[t.p.mv].nom].join(' '))).includes(w)); });
  $('#mosa').innerHTML = galerie.map(t => { const [w, h, , c] = IMAGES[t.k], r = Math.max(.66, Math.min(2.2, w / h)); return `<button data-zoom="${t.k}" style="--r:${r.toFixed(3)}"><i style="--c:${c}">${img(t.k, `(max-width:760px) ${Math.round(r * 190)}px, ${Math.round(r * 240)}px`)}</i><b>${t.titre}</b><small>${court(t.p)}, ${t.date}</small></button>`; }).join('') || `<p class="rien">Aucun tableau trouvé. Essaie un peintre, une ville ou un musée.</p>`;
}
// Les tableaux sous droits ou sans photo libre, à compléter avec tes images, et le passage d'un appareil à l'autre
function manquants() {
  const l = ORDRE.flatMap(p => p.o.filter(o => !o[0] || URLS[o[0]]).map(o => [p, o])), n = l.filter(([, o]) => o[0]).length;
  return `<section class="miens"><h2>Ajouter les tableaux manquants</h2>
  <p>Ces ${l.length} tableaux sont encore sous droits, ou sans photo libre. Choisis une image pour chacun : elle s'affiche partout dans l'application et reste sur cet appareil.</p>
  <ul>${l.map(([p, o]) => `<li><span><b>${o[1]}</b><a href="#peintre-${p.id}">${p.nom}</a></span><label class="btn${o[0] ? '' : ' plein'}">${o[0] ? 'Changer' : 'Ajouter'}<input type="file" accept="image/*" data-accroche="${cle(p, o)}" aria-label="Image pour ${attr(o[1])}"></label></li>`).join('')}</ul>
  <h3>Les retrouver sur un autre appareil</h3>
  <p>Enregistre tes images dans un fichier et envoie-le sur ta tablette ou ton téléphone. Là-bas, ouvre cette page et choisis « Reprendre un fichier ».</p>
  <div class="liens"><button class="btn" data-exporte ${n ? '' : 'disabled'}>Enregistrer mes images (${n})</button><label class="btn">Reprendre un fichier<input type="file" accept=".txt,text/plain" data-importe></label></div>
  <p id="etat-images" role="status"></p></section>`;
}
function tableaux() {
  const v = vue('tableaux'); if (v.firstChild) return;
  v.innerHTML = `<div class="in"><div class="tete"><h1>Les tableaux célèbres</h1><p>${TOILES.length} chefs-d'œuvre. Touche une image pour l'agrandir et savoir quoi regarder.</p></div>
  <div class="outils"><input id="cherche" type="search" placeholder="Monet, Louvre, Madrid…" aria-label="Chercher un tableau, un peintre ou un musée" autocomplete="off"><div class="puces">${EPOQUES.map((e, i) => `<button data-ep="${i}" aria-pressed="${i === ep}">${e[0].replace(/^([XVI]+)e$/, '$1<sup style="font-size:.7em;line-height:0">e</sup>')}</button>`).join('')}</div></div><div class="mosa" id="mosa"></div>${manquants()}</div>`;
  $('#cherche').value = cherche;
  $('#cherche').addEventListener('input', e => { cherche = e.target.value; mosaique(); });
  mosaique();
}

/* ---- Fiche d'un peintre ---- */
// Son histoire, ses dates, son style
const vie = p => `<div class="in vie"><div><h2>Son histoire</h2><p>${p.plus}</p><div class="patte"><h3>Sa patte</h3><p>${p.patte}</p></div></div><div><h2>En quelques dates</h2><ol>${p.dates.map(([a, t]) => `<li><b>${a}</b><span>${t}</span></li>`).join('')}</ol></div></div>`;
// Tableau sous droits ou sans photo libre : une case vide, à remplir avec ta propre image si tu veux
const cle = (p, o) => `${p.id}_${p.o.indexOf(o)}`;
const vide = (p, o) => `<div class="case grande"><label class="btn">Accrocher mon image<input type="file" accept="image/*" data-accroche="${cle(p, o)}"></label><small class="aide"></small></div>`;
const legende = (p, o) => `<p class="cartel"><b>${o[1]}</b>, ${o[2]}<br>${o[3]}<br><a href="${lienImage(o, p)}" target="_blank" rel="noopener">Voir le tableau en ligne</a></p>`;
const lienImage = (o, p) => `https://www.google.com/search?udm=2&q=${encodeURIComponent(o[1] + ' ' + p.nom)}`;
const pano = o => o[5] ? `<a href="https://panoramadelart.com/analyse/${o[5]}" target="_blank" rel="noopener">Analyse complète</a>` : '';
const retire = k => URLS[k] ? `<button class="lien" data-retire="${k}">Retirer mon image</button>` : '';
function oeuvre(o, p) {
  const [k, titre, date, lieu, voir] = o;
  return k ? `<article class="oeuvre"><div>${cadre(k, '(max-width:760px) 92vw, 700px')}</div><div><h3>${titre}</h3><p class="l">${date}. ${lieu}.</p><p>${voir}</p><div class="liens">${pano(o)}${retire(k)}</div></div></article>`
    : `<article class="oeuvre">${vide(p, o)}<div><h3>${titre}</h3><p class="l">${date}. ${lieu}.</p><p>${voir}</p><div class="liens"><a href="${lienImage(o, p)}" target="_blank" rel="noopener">Voir le tableau en ligne</a>${pano(o)}</div></div></article>`;
}
const suite = (a, b, h) => `<nav class="suite" aria-label="Précédent et suivant">${[a, b].map((x, i) => x ? `<a href="#${h}-${x.id}" style="${mur(MV[x.mv] || x)}"><small>${i ? 'Ensuite' : 'Avant'}</small><b>${court(x)}</b></a>` : '<span></span>').join('')}</nav>`;
function peintre(id) {
  const p = PT[id], m = MV[p.mv], k = cover(p), i = ORDRE.indexOf(p), amis = ORDRE.filter(q => q.mv === p.mv && q !== p);
  const t = k && TOILES.find(t => t.k === k), vedette = p.o.find(o => k && o[0] === k) || p.o[0], autres = p.o.filter(o => o !== vedette);

  vue('fiche').innerHTML = `
  <div class="mur" style="${mur(m)}"><div class="in"><button class="retour" data-retour>← Retour</button><div class="duo">
    <div><p class="d">${p.vie} · ${p.pays}</p><h1>${p.nom}</h1><p class="hook">${p.hook}</p><p class="bio" style="margin-top:16px">${p.bio}</p>
    <div class="acts"><a class="btn" href="#mouvement-${m.id}">${m.nom}</a></div></div>
    <div>${k ? cadre(k, '(max-width:760px) 92vw, 600px', { vite: 1 }) + cartel(k) : vide(p, vedette) + legende(p, vedette)}</div>
  </div><div class="sais"><h3>${k ? 'À regarder' : 'À quoi ressemble ce tableau'}</h3><p>${vedette[4]} ${pano(vedette)} ${retire(k)}</p></div></div></div>
  ${vie(p)}
  <div class="in anecs"><h2>${p.anecdotes.length > 1 ? 'Anecdotes' : "L'anecdote"}</h2>${p.anecdotes.map(a => `<p>${a}</p>`).join('')}</div>
  ${autres.length ? `<div class="in oeuvres" style="${mur(m)}">${autres.map(o => oeuvre(o, p)).join('')}</div>` : ''}
  ${amis.length ? `<div class="in memes"><h2>Dans la même salle</h2><div class="rang">${amis.map(vignette).join('')}</div></div>` : ''}
  ${suite(ORDRE[i - 1], ORDRE[i + 1], 'peintre')}`;
}
function mouvement(id) {
  const m = MV[id], i = MOUVEMENTS.indexOf(m), ps = ORDRE.filter(p => p.mv === id), k = ps.map(p => cover(p)).find(k => k);
  vue('fiche').innerHTML = `
  <div class="mur" style="${mur(m)}"><div class="in"><button class="retour" data-retour>← Retour</button><div class="duo">
    <div><p class="d">${m.d}</p><h1${/\S{15}/.test(m.nom) ? ' class="long"' : ''}>${m.nom}</h1><p class="hook" style="margin-bottom:22px">${m.bref}</p><h3>Pour le reconnaître</h3><ul class="signes">${m.signes.map(s => `<li>${s}</li>`).join('')}</ul></div>
    ${k ? `<div>${cadre(k, '(max-width:760px) 92vw, 600px', { vite: 1 })}<p class="cartel"><b>${TOILES.find(t => t.k === k).titre}</b><br>${TOILES.find(t => t.k === k).p.nom}</p></div>` : `<div>${vide(ps[0], ps[0].o[0])}<p class="cartel"><b>${ps[0].o[0][1]}</b><br>${ps[0].nom}</p></div>`}
  </div></div></div>
  <div class="in anecs"><h2>Que se passe-t-il à l'époque ?</h2><p style="grid-column:1/-1;max-width:62ch">${m.contexte}</p></div>
  <div class="in memes"><h2>${ps.length > 1 ? 'Ses grands peintres' : 'Son grand peintre'}</h2><div class="rang">${ps.map(vignette).join('')}</div></div>
  ${suite(MOUVEMENTS[i - 1], MOUVEMENTS[i + 1], 'mouvement')}`;
}

/* ---- Quiz ---- */
let q = null;
const voisins = (p, n) => { const i = ORDRE.indexOf(p); return melange(ORDRE.filter((x, j) => x !== p && Math.abs(i - j) < 11)).slice(0, n); };
function question(type) {
  if (type === 'anecdote') {
    const l = PEINTRES.flatMap(p => p.anecdotes.filter(a => !minus(a).includes(minus(court(p).split(' ').pop()))).map(a => [p, a])), [p, a] = l[hasard(l.length)];
    return { type, id: a, p: p.id, titre: 'De qui parle cette anecdote ?', texte: a, bon: court(p), choix: melange([p, ...voisins(p, 3)]).map(court), suite: `${p.nom}, ${p.vie}. ${p.hook}.` };
  }
  const t = TOILES[hasard(TOILES.length)], p = t.p, fin = `<b>${t.titre}</b>, ${p.nom}, ${t.date}. ${t.voir}`, base = { type, id: t.k, k: t.k, p: p.id, suite: fin };
  if (type === 'detail') { const [w, h] = IMAGES[t.k]; return { ...base, titre: 'De quel tableau vient ce détail ?', x: 25 + hasard(50), y: 25 + hasard(40), z: Math.max(w, h) > 800 ? 2.6 : 2.2, bon: t.titre, choix: melange([t, ...melange(TOILES.filter(o => o.p !== p && Math.abs(ORDRE.indexOf(o.p) - ORDRE.indexOf(p)) < 14)).slice(0, 3)]).map(o => o.titre) }; }
  if (type === 'mouvement') { const i = MOUVEMENTS.findIndex(m => m.id === p.mv); return { ...base, titre: 'À quel mouvement appartient ce tableau ?', bon: MV[p.mv].nom, choix: melange([MOUVEMENTS[i], ...melange(MOUVEMENTS.filter((m, j) => j !== i && Math.abs(i - j) < 7)).slice(0, 3)]).map(m => m.nom) }; }
  return { ...base, titre: 'Qui a peint ce tableau ?', bon: court(p), choix: melange([p, ...voisins(p, 3)]).map(court) };
}
function partie() {
  const l = [], vu = new Set();
  for (const t of ['peintre', 'anecdote', 'peintre', 'detail', 'mouvement', 'anecdote', 'peintre', 'detail', 'mouvement', 'peintre']) { let x, n = 0; do x = question(t); while ((vu.has(x.p) || new Set(x.choix).size < 4) && n++ < 60); vu.add(x.p); l.push(x); }
  q = { l, i: 0, rep: [] };
}
function quiz() {
  if (!q) partie();
  const v = vue('quiz'), n = q.l.length, bons = q.rep.filter((r, i) => r === q.l[i].bon).length;
  const barre = `<div class="barre" role="img" aria-label="Question ${Math.min(q.i + 1, n)} sur ${n}">${q.l.map((x, i) => `<i class="${q.rep[i] ? (q.rep[i] === x.bon ? 'ok' : 'ko') : i === q.i ? 'la' : ''}"></i>`).join('')}</div>`;
  if (q.i >= n) {
    const mieux = bons > mem.record; if (mieux) { mem.record = bons; garde(); }
    const rate = [...new Set(q.l.filter((x, i) => q.rep[i] !== x.bon).map(x => x.p))].map(i => PT[i]);
    v.innerHTML = `<div class="quiz">${barre}<p class="score">${bons}/${n}</p><h1 style="font-size:clamp(24px,4vw,34px);margin:10px 0">${bons === n ? 'Sans faute ! Le musée peut te confier les clés.' : bons > 7 ? 'Bel œil. Tu pourrais guider la visite.' : bons > 4 ? 'Bien parti. Encore quelques salles à explorer.' : "C'est en se trompant qu'on retient."}</h1><p>Ton record : ${mem.record}/${n}${mieux && bons ? ', nouveau !' : '.'}</p><div class="acts"><button class="btn plein" data-rejoue>Rejouer</button></div>${rate.length ? `<div class="memes" style="margin-top:34px"><h2>À revoir</h2><div class="rang">${rate.map(vignette).join('')}</div></div>` : ''}</div>`;
    return;
  }
  const x = q.l[q.i], r = q.rep[q.i];
  v.innerHTML = `<div class="quiz">${barre}<h1 style="font-size:clamp(24px,4vw,34px)">${x.titre}</h1>
  ${x.texte ? `<blockquote>${x.texte}</blockquote>` : x.type === 'detail' && !r ? `<div class="img det"><img src="${grande(x.k)}" alt="Détail d'un tableau" style="transform:scale(${x.z});transform-origin:${x.x}% ${x.y}%;background:${IMAGES[x.k][3]}"></div>` : `<div class="img">${img(x.k, '(max-width:760px) 92vw, 600px', { vite: 1, alt: 'Tableau à identifier' })}</div>`}
  <div class="choix">${x.choix.map((c, i) => `<button data-choix="${i}" ${r ? 'disabled' : ''} class="${r ? (c === x.bon ? 'ok' : c === r ? 'ko' : '') : ''}">${c}</button>`).join('')}</div>
  ${r ? `<div class="verd" role="status"><p><b>${r === x.bon ? 'Exact !' : 'Raté.'}</b> ${x.suite}</p><div class="acts" style="margin:0"><button class="btn plein" data-suivant>${q.i + 1 < n ? 'Question suivante' : 'Voir mon score'}</button><a class="btn" href="#peintre-${x.p}">Sa fiche</a></div></div>` : ''}</div>`;
  const s = q.l[q.i + 1]; if (s?.k && !URLS[s.k]) new Image().src = `${fichier(s.k)}${s.type === 'detail' ? '' : '-s'}.webp`;
}

/* ---- Tableau en grand ---- */
const dlg = $('#zoom'); let liste = TOILES, pos = 0;
function grand() {
  const t = liste[pos], [w, h, , c] = IMAGES[t.k];
  dlg.innerHTML = `<div class="vue"><div class="toile"><img src="${grande(t.k)}" width="${w}" height="${h}" alt="${attr(t.titre)}" style="background:${c}"></div><footer><div><p><b>${t.titre}</b>, ${t.p.nom}, ${t.date}. ${t.lieu}.</p><p>${t.voir}</p></div><nav>${liste.length > 1 ? '<button data-pas="-1" aria-label="Tableau précédent">←</button><button data-pas="1" aria-label="Tableau suivant">→</button>' : ''}<a href="#peintre-${t.p.id}" data-ferme>Sa fiche</a><button data-ferme>Fermer</button></nav></footer></div>`;
}
function ouvre(k, l) { liste = l.some(t => t.k === k) ? l : TOILES; pos = liste.findIndex(t => t.k === k); grand(); if (!dlg.open) dlg.showModal(); }
const pas = n => { pos = (pos + n + liste.length) % liste.length; grand(); };
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') pas(1); if (e.key === 'ArrowLeft') pas(-1); });

/* ---- Tes images dans les cadres vides : gardées par ce navigateur, jamais envoyées ---- */
const base = f => new Promise((ok, ko) => {
  const r = indexedDB.open('histoire-art', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('images');
  r.onerror = () => ko(r.error);
  r.onsuccess = () => { const t = r.result.transaction('images', 'readwrite'), q = f(t.objectStore('images')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => ko(t.error); };
});
const place = c => { const i = c.lastIndexOf('_'); return PT[c.slice(0, i)]?.o[+c.slice(i + 1)]; };
function pose(c, { b, w, h, m }) { const o = place(c), k = 'moi_' + c; if (!o || (o[0] && !URLS[k])) return; if (URLS[k]) URL.revokeObjectURL(URLS[k]); URLS[k] = URL.createObjectURL(b); IMAGES[k] = [w, h, w, m]; o[0] = k; }
function refait() { TOILES = inventaire(); friseFaite = 0; vue('tableaux').innerHTML = ''; galerie = TOILES; const y = scrollY; route(); scrollTo(0, y); }
async function accroche(c, f, cadreVide) {
  try {
    const i = await createImageBitmap(f), z = Math.min(1, 1400 / Math.max(i.width, i.height)), w = Math.round(i.width * z), h = Math.round(i.height * z);
    const t = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = t.getContext('2d'); x.drawImage(i, 0, 0, w, h);
    const b = await new Promise(ok => t.toBlob(ok, 'image/webp', .86));
    x.drawImage(i, 0, 0, 1, 1); const [R, G, B] = x.getImageData(0, 0, 1, 1).data, v = { b, w, h, m: `rgb(${R},${G},${B})` };
    pose(c, v); refait();
    await base(s => s.put(v, c)).catch(() => { }); navigator.storage?.persist?.().catch(() => { });
  } catch { (cadreVide?.querySelector('.aide') || $('#etat-images')).textContent = "Ce fichier n'est pas une image lisible. Essaie un JPG ou un PNG."; }
}
function decroche(k) { const c = k.slice(4), o = place(c); o[0] = null; URL.revokeObjectURL(URLS[k]); delete URLS[k]; delete IMAGES[k]; if (q?.l.some(x => x.k === k)) q = null; base(s => s.delete(c)).catch(() => { }); refait(); }
document.addEventListener('change', e => { if (e.target.dataset?.importe !== undefined && e.target.files[0]) return importe(e.target.files[0]); const c = e.target.dataset?.accroche; if (c && e.target.files[0]) accroche(c, e.target.files[0], e.target.closest('.case.grande')); });
// Toutes tes images dans un seul fichier, à reprendre sur un autre appareil
const etat = t => { $('#etat-images').textContent = t; };
const enTexte = b => new Promise((ok, ko) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = ko; f.readAsDataURL(b); });
async function exporte() {
  try {
    const [ks, vs] = [await base(s => s.getAllKeys()), await base(s => s.getAll())], images = {};
    for (let i = 0; i < ks.length; i++) { const { b, w, h, m } = vs[i]; images[ks[i]] = { w, h, m, d: await enTexte(b) }; }
    const f = new File([JSON.stringify({ application: 'histoire-art', images })], 'mes-tableaux.txt', { type: 'text/plain' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f], title: 'Mes tableaux' }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    etat('Le fichier « mes-tableaux.txt » est dans tes téléchargements.');
  } catch { etat("Le fichier n'a pas pu être créé. Réessaie."); }
}
async function importe(f) {
  try {
    const { application, images } = JSON.parse(await f.text()); if (application !== 'histoire-art') throw 0;
    let n = 0;
    for (const [c, { w, h, m, d }] of Object.entries(images)) {
      const o = place(c), [, type, code] = /^data:(image\/(?:webp|png|jpeg));base64,([\w+/=]+)$/.exec(d) || [];
      if (!o || (o[0] && !URLS[o[0]]) || !code || !(w > 0 && h > 0) || !/^rgb\(\d+,\d+,\d+\)$/.test(m)) continue;
      const v = { b: new Blob([Uint8Array.from(atob(code), x => x.charCodeAt(0))], { type }), w: +w, h: +h, m };
      pose(c, v); await base(s => s.put(v, c)); n++;
    }
    refait(); etat(n ? `${n} image${n > 1 ? 's reprises' : ' reprise'}.` : 'Ce fichier ne contient aucune image à reprendre.');
    navigator.storage?.persist?.().catch(() => { });
  } catch { etat("Ce fichier ne vient pas de l'application. Choisis « mes-tableaux.txt »."); }
}
const image = l => [...l || []].find(f => f.type.startsWith('image/'));
addEventListener('paste', e => {
  const f = image(e.clipboardData?.files), l = [...document.querySelectorAll('[data-vue]:not([hidden]) .case.grande')], c = l.find(x => x.matches(':hover')) || l[0];
  if (f && c) { e.preventDefault(); accroche(c.querySelector('[data-accroche]').dataset.accroche, f, c); }
});
document.addEventListener('dragover', e => { if (e.target.closest?.('.case.grande')) e.preventDefault(); });
document.addEventListener('drop', e => { const c = e.target.closest?.('.case.grande'), f = image(e.dataTransfer?.files); if (c) { e.preventDefault(); if (f) accroche(c.querySelector('[data-accroche]').dataset.accroche, f, c); } });

/* ---- Navigation ---- */
const lieux = {}; let ici = '', pile = 0;
function route() {
  if (ici) lieux[ici] = scrollY;
  const h = decodeURIComponent(location.hash.slice(1)), [, genre, id] = h.match(/^(peintre|mouvement)-(.+)$/) || [];
  let v = ['jour', 'frise', 'tableaux', 'quiz'].includes(h) ? h : 'jour';
  if (genre === 'peintre' && PT[id]) { v = 'fiche'; peintre(id); }
  else if (genre === 'mouvement' && MV[id]) { v = 'fiche'; mouvement(id); }
  else ({ jour, frise, tableaux, quiz })[v]();
  document.querySelectorAll('[data-vue]').forEach(s => { s.hidden = s.dataset.vue !== v; });
  document.querySelectorAll('#nav a').forEach(a => a.dataset.v === v || (v === 'fiche' && a.dataset.v === 'frise') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  ici = h || 'jour'; if (dlg.open) dlg.close();
  scrollTo(0, v === 'frise' || v === 'tableaux' ? lieux[ici] || 0 : 0);
}
addEventListener('hashchange', () => { pile++; route(); });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-zoom],[data-saut],[data-recul],[data-retour],[data-ep],[data-choix],[data-suivant],[data-rejoue],[data-pas],[data-ferme],[data-retire],[data-exporte],.toile'); if (!t) return;
  const d = t.dataset;
  if (d.zoom) { const p = TOILES.find(x => x.k === d.zoom).p; ouvre(d.zoom, t.closest('.mosa') ? galerie : TOILES.filter(x => x.p === p)); }
  else if (d.saut) { e.preventDefault(); vue('frise').querySelector(`[data-salle=${d.saut}]`).scrollIntoView(); }
  else if (d.recul) { e.preventDefault(); recul = +d.recul; jour(); scrollTo(0, 0); }
  else if ('retour' in d) { if (pile > 0) { pile -= 2; history.back(); } else location.hash = 'frise'; }
  else if (d.ep) { ep = +d.ep; document.querySelectorAll('[data-ep]').forEach(b => b.setAttribute('aria-pressed', b === t)); mosaique(); }
  else if (d.choix) { q.rep[q.i] = q.l[q.i].choix[+d.choix]; quiz(); $('[data-suivant]')?.focus({ preventScroll: true }); $('.verd')?.scrollIntoView({ block: 'nearest' }); }
  else if ('suivant' in d) { q.i++; quiz(); scrollTo(0, 0); }
  else if ('rejoue' in d) { partie(); quiz(); scrollTo(0, 0); }
  else if (d.pas) pas(+d.pas);
  else if ('ferme' in d) dlg.close();
  else if (d.retire) decroche(d.retire);
  else if (d.exporte !== undefined) exporte();
  else if (t.classList.contains('toile')) { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (t.classList.toggle('gros')) { t.scrollLeft = x * t.scrollWidth - r.width / 2; t.scrollTop = y * t.scrollHeight - r.height / 2; } }
});
// Au survol ou au toucher d'une vignette, la grande image commence déjà à charger
const chaud = new Set();
document.addEventListener('pointerover', e => { const p = PT[e.target.closest?.('.vign')?.dataset.p], k = p && cover(p); if (k && !chaud.has(k)) { chaud.add(k); new Image().src = grande(k); } }, { passive: true });

/* ---- Démarrage (une nouvelle version de la page ne fait pas perdre la partie en cours) ---- */
const start = s => { if (s?.q?.l && !s.q.l.some(x => x.k?.startsWith('moi_'))) q = s.q; if (s?.cherche) cherche = s.cherche; if (s?.ep) ep = s.ep; route(); };
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ q, cherche, ep }));
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
/* ---- Installation sur l'écran d'accueil et mises à jour (site GitHub seulement) ---- */
if ($('link[rel=manifest]') && location.protocol.startsWith('http')) {
  const bouton = $('#installer'), aide = $('#aide-installer'), corps = $('#etapes-installer'), ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const [, marque, num] = ua.match(/(SamsungBrowser|Firefox|EdgA|OPR|DuckDuckGo|YaBrowser)\/(\d+)/) || (/; wv\)/.test(ua) ? [0, 'Fenêtre intégrée', ''] : ua.match(/(Chrome|CriOS|Version)\/(\d+)/)) || [0, 'Inconnu', ''];
  const integre = document.referrer.startsWith('android-app://'); // page ouverte à l'intérieur d'une autre application
  const ouverte = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const lien = location.origin + location.pathname + '?installer';
  let invite = null, fini = false;
  const liste = l => `<ol>${l.map(t => `<li>${t}</li>`).join('')}</ol>`;
  const remplis = () => {
    corps.innerHTML = fini ? '<p>C\'est fait. Cherche l\'icône jaune sur ton écran d\'accueil ou dans tes applications.</p>'
      : invite ? '<p>Tout est prêt.</p><p><button class="btn plein" data-installe>Installer maintenant</button></p>'
      : ios ? liste(['Ouvre cette page dans Safari.', 'Touche le bouton Partager, le carré avec une flèche vers le haut.', 'Choisis « Sur l\'écran d\'accueil », puis « Ajouter ».'])
      : (marque !== 'Chrome' || integre) && android ? `<p>L'installation se fait depuis Chrome.</p><p><a class="btn plein" href="intent://${lien.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(lien)};end">Ouvrir dans Chrome</a></p><p>Si rien ne se passe, touche les trois points, puis « Ouvrir dans Chrome ».</p>`
      : '<p>Laisse cette fenêtre ouverte une trentaine de secondes : un bouton « Installer maintenant » peut apparaître ici.</p><p>Sinon, à la main :</p>' + liste(['Touche les trois points de Chrome, en haut à droite.', 'Choisis « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».', 'Confirme avec « Installer ».']);
    $('#diag-installer').textContent = `Infos techniques : ${marque === 'Version' ? 'Safari' : marque} ${num}, ${integre ? 'ouvert depuis ' + document.referrer.slice(14).replace(/\/$/, '') : 'onglet normal'}, invitation ${invite ? 'reçue' : fini ? 'terminée' : 'pas reçue'}, service ${navigator.serviceWorker?.controller ? 'actif' : 'inactif'}`;
  };
  const montre = () => { remplis(); if (!aide.open) aide.showModal(); };
  const propose = () => { const i = invite; invite = null; i.prompt(); i.userChoice?.then(() => { if (aide.open) remplis(); }); };
  bouton.hidden = !!(ouverte || mem.installee || !(ios || android));
  // On laisse aussi Chrome afficher sa propre invitation
  addEventListener('beforeinstallprompt', e => { invite = e; fini = false; bouton.hidden = false; if (aide.open) remplis(); });
  addEventListener('appinstalled', () => { mem.installee = 1; garde(); fini = true; invite = null; bouton.hidden = true; if (aide.open) remplis(); });
  bouton.onclick = () => { invite ? propose() : montre(); };
  corps.onclick = e => { if (e.target.closest('[data-installe]') && invite) propose(); };
  if (new URLSearchParams(location.search).has('installer') && !ouverte) montre();

  // Nouvelle version : rechargée tout de suite si tu n'as encore rien touché, sinon proposée
  if ('serviceWorker' in navigator) {
    let touche = false;
    for (const t of ['pointerdown', 'keydown', 'wheel']) addEventListener(t, () => { touche = true; }, { once: true, passive: true });
    const sw = navigator.serviceWorker, verifie = () => sw.controller?.postMessage('verifie');
    sw.addEventListener('message', e => {
      if (e.data !== 'nouvelle-version') return;
      let recent = true; try { recent = Date.now() - (sessionStorage.getItem('histoire-art-maj') || 0) < 6e4; sessionStorage.setItem('histoire-art-maj', Date.now()); } catch { }
      if (!touche && !recent) location.reload(); else $('#maj').hidden = false;
    });
    $('#maj button').onclick = () => location.reload();
    const lance = () => { sw.register('sw.js').catch(() => { }); verifie(); };
    document.readyState === 'complete' ? lance() : addEventListener('load', lance);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) verifie(); });
  }
}
// Raccroche tes images, s'il y en a, une fois la page affichée
(async () => { try { const ks = await base(s => s.getAllKeys()); if (!ks.length) return; const vs = await base(s => s.getAll()); ks.forEach((c, i) => pose(c, vs[i])); refait(); } catch { } })();
}
