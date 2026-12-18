// Bônus de Pontos: código do widget, baixado pelo instalar.js. Desenvolvido por Digital Press BR.
module.exports.rodar = async function (args, config) {
// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: purple; icon-glyph: plane;

// Bônus de Pontos: campanhas de bônus na transferência de pontos abertas hoje
// (Livelo e Esfera para Smiles, Azul Fidelidade e LATAM Pass).
// Desenvolvido por Digital Press BR.

const DADOS = "https://raw.githubusercontent.com/digitalpressbr/bonus-pontos/main/data.json";
const LOGO = "https://raw.githubusercontent.com/digitalpressbr/bonus-pontos/main/digitalpress.png";

// COR E MODELO: toque e segure o widget, Editar Widget, e escreva no campo "Parameter".
// Cores: roxo, azul, verde, coral, agua. Modelos: cartao, painel, bilhete. Exemplo: azul painel
const CORES = {
  roxo: { l: ["#E0C8FE", "#D5B2FF", "#261736", "#5D258B"], d: ["#2E1C41", "#3F2956", "#F5EEFF", "#D7B6FF"] },
  azul: { l: ["#CFE3FF", "#B5D2FF", "#0F2038", "#1447A8"], d: ["#14233D", "#20365A", "#EEF4FF", "#A9CBFF"] },
  verde: { l: ["#CDEFD9", "#B0E3C3", "#0F2A1B", "#12653A"], d: ["#12301F", "#1D4630", "#ECFAF1", "#9FE3BC"] },
  coral: { l: ["#FFD9CC", "#FFC2AE", "#3A140A", "#99290A"], d: ["#3A1A12", "#55281C", "#FFF1EC", "#FFBFA8"] },
  agua: { l: ["#C9EEF0", "#A9E0E4", "#0B2A2D", "#0B6168"], d: ["#0F2E31", "#184347", "#EAFAFB", "#9CE1E6"] },
};
const pedido = String(args.widgetParameter || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
// FOCO: escreva "foco" e a rota que interessa, por exemplo: foco smiles | foco esfera azul | verde painel foco latam
const corte = pedido.indexOf("foco"), visual = corte < 0 ? pedido : pedido.slice(0, corte), alvo = corte < 0 ? "" : pedido.slice(corte + 4);
const FOCO = { de: alvo.includes("livelo") ? "Livelo" : alvo.includes("esfera") ? "Esfera" : "",
  para: alvo.includes("smiles") ? "Smiles" : alvo.includes("azul") ? "Azul Fidelidade" : alvo.includes("latam") ? "LATAM Pass" : "" };
const noFoco = (de, para) => (FOCO.de || FOCO.para) && (!FOCO.de || FOCO.de === de) && (!FOCO.para || FOCO.para === para);
const nomeCor = Object.keys(CORES).find(k => visual.includes(k)) || "roxo";
const modelo = visual.includes("painel") ? 1 : visual.includes("bilhete") ? 2 : 0;
const L = CORES[nomeCor].l, D = CORES[nomeCor].d;
const cor = (i, a) => (modelo === 0 ? Color.dynamic(new Color(L[i], a || 1), new Color(D[i], a || 1)) : new Color(D[i], a || 1));
const FUNDO = modelo === 2 ? new Color(L[3]) : cor(0);
const BLOCO = cor(1), TINTA = cor(2), CINZA = cor(2, 0.72), DESTAQUE = cor(3);

const fm = FileManager.local();
const p2 = n => String(n).padStart(2, "0");
const meiaNoite = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const HOJE = meiaNoite(new Date());

// Busca os dados. Sem internet, usa a última cópia guardada no aparelho.
async function carregar() {
  const copia = fm.joinPath(fm.cacheDirectory(), "bonus_pontos.json");
  try {
    const r = new Request(DADOS + "?t=" + Math.floor(Date.now() / 600000));
    r.timeoutInterval = 15;
    const j = await r.loadJSON();
    if (j && Array.isArray(j.items)) { fm.writeString(copia, JSON.stringify(j)); return j; }
  } catch (e) {}
  try { if (fm.fileExists(copia)) return JSON.parse(fm.readString(copia)); } catch (e) {}
  return null;
}

function diasAte(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ""));
  if (!m) return NaN;
  return Math.round((new Date(+m[1], +m[2] - 1, +m[3]).getTime() - HOJE) / 86400000);
}
function ate(i, curto) {
  const n = diasAte(i.until), m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(i.until || ""));
  if (isNaN(n)) return "Sem data de término";
  const t = "Até " + m[3] + "/" + m[2];
  return curto ? t : t + " · " + (n === 0 ? "último dia" : n === 1 ? "amanhã" : n + " dias");
}
function carimbo(at, curto) {
  const a = new Date(at);
  if (!at || isNaN(a.getTime())) return "Sem dados ainda";
  const n = Math.round((HOJE - meiaNoite(a)) / 86400000);
  const dia = n === 0 ? "hoje" : n === 1 ? "ontem" : p2(a.getDate()) + "/" + p2(a.getMonth() + 1);
  const hora = p2(a.getHours()) + ":" + p2(a.getMinutes());
  return curto ? dia.charAt(0).toUpperCase() + dia.slice(1) + " " + hora : "Atualizado " + dia + " às " + hora;
}
// As campanhas válidas hoje, da maior para a menor.
function abertas(d) {
  const lista = d && Array.isArray(d.items) ? d.items : [];
  return lista.filter(i => i && i.from && i.to && Number(i.pct) > 0 && !(diasAte(i.until) < 0))
    .map(i => ({ from: String(i.from), to: String(i.to), pct: Math.round(Number(i.pct)), until: String(i.until || ""), note: String(i.note || ""), url: /^https:\/\//.test(String(i.url || "")) ? String(i.url) : "" }))
    .sort((a, b) => b.pct - a.pct || a.until.localeCompare(b.until)).slice(0, 6);
}

const ORIGENS = ["Livelo", "Esfera"], DESTINOS = ["Smiles", "Azul Fidelidade", "LATAM Pass"];
const ddmm = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || "")); return m ? m[3] + "/" + m[2] : ""; };
// As rotas sem campanha aberta: primeiro a prevista, depois a que encerrou há pouco, por fim a que está sem nada.
function outras(d, lista) {
  const fora = [], extras = d && Array.isArray(d.others) ? d.others : [], antigas = d && Array.isArray(d.items) ? d.items : [];
  const pct = n => (Number(n) > 0 ? " · " + Math.round(Number(n)) + "%" : "");
  for (const de of ORIGENS) for (const para of DESTINOS) {
    if (lista.some(i => i.from === de && i.to === para)) continue;
    const o = extras.find(x => x && x.from === de && x.to === para) || {};
    const velha = antigas.find(x => x && x.from === de && x.to === para && diasAte(x.until) < 0);
    let ordem = 2, frase = "Sem campanha";
    if (o.status === "soon" && diasAte(o.date) > 0) { ordem = 0; frase = "Prevista " + ddmm(o.date) + pct(o.pct); }
    else if (o.status === "ended" && diasAte(o.date) < 0) { ordem = 1; frase = "Encerrou " + ddmm(o.date) + pct(o.pct); }
    else if (velha) { ordem = 1; frase = "Encerrou " + ddmm(velha.until) + pct(velha.pct); }
    fora.push({ de, para, rota: de + " → " + para, frase, ordem });
  }
  return fora.sort((a, b) => a.ordem - b.ordem);
}
// Uma rota sem campanha aberta, numa linha só.
function linhaCurta(pai, o) {
  const s = pai.addStack();
  s.layoutHorizontally(); s.centerAlignContent();
  texto(s, o.rota, 12, o.ordem === 2 ? "" : "s", o.ordem === 2 ? CINZA : TINTA);
  s.addSpacer();
  texto(s, o.frase, 12, "", o.ordem === 0 ? DESTAQUE : CINZA);
}
function linhasCurtas(w, lista, folga) { lista.forEach((o, k) => { if (k) w.addSpacer(folga); linhaCurta(w, o); }); }

function texto(pai, s, tam, peso, corTexto, linhas) {
  const t = pai.addText(String(s));
  t.font = peso === "b" ? Font.boldSystemFont(tam) : peso === "s" ? Font.semiboldSystemFont(tam) : Font.systemFont(tam);
  if (corTexto) t.textColor = corTexto;
  t.lineLimit = linhas || 1;
  t.minimumScaleFactor = 0.7;
  return t;
}
// Uma campanha: o canhoto com o percentual, a rota e a validade.
function linha(pai, i, comRegra) {
  const s = pai.addStack();
  s.layoutHorizontally(); s.centerAlignContent(); s.spacing = 10;
  if (i.url) s.url = i.url;
  const c = s.addStack();
  c.size = new Size(54, 34); c.backgroundColor = DESTAQUE; c.cornerRadius = 9; c.centerAlignContent();
  c.addSpacer(); texto(c, i.pct + "%", 15, "b", FUNDO); c.addSpacer();
  const v = s.addStack();
  v.layoutVertically(); v.spacing = 2;
  texto(v, i.from + " → " + i.to, 14, "s", TINTA);
  texto(v, ate(i), 12, "", CINZA);
  if (comRegra && i.note) texto(v, i.note, 11, "", CINZA, 2);
  s.addSpacer();
}
function cabecalho(w, d) {
  const h = w.addStack();
  h.layoutHorizontally(); h.centerAlignContent();
  texto(h, "Bônus de pontos", 12, "s", TINTA);
  h.addSpacer();
  texto(h, carimbo(d && d.at), 11, "", CINZA);
}
async function assinatura(w) {
  const s = w.addStack();
  s.layoutHorizontally(); s.centerAlignContent(); s.spacing = 5;
  try {
    const arq = fm.joinPath(fm.cacheDirectory(), "digitalpress.png");
    if (!fm.fileExists(arq)) fm.writeImage(arq, await new Request(LOGO).loadImage());
    const img = s.addImage(fm.readImage(arq));
    img.imageSize = new Size(14, 14); img.cornerRadius = 7;
  } catch (e) {}
  texto(s, "Desenvolvido por Digital Press BR", 10, "", CINZA);
}

// Tela Bloqueada: sem cor, só texto.
function bloqueio(lista, fam) {
  const w = new ListWidget(), b = lista[0];
  if (fam === "accessoryInline") { texto(w, b ? "Bônus " + b.pct + "% " + b.to.split(" ")[0] : "Sem bônus de pontos", 12, ""); return w; }
  if (fam === "accessoryCircular") { const a = texto(w, "Bônus", 10, ""); a.centerAlignText(); const p = texto(w, b ? b.pct + "%" : "0", 15, "b"); p.centerAlignText(); return w; }
  texto(w, b ? "Bônus até " + b.pct + "%" : "Bônus de pontos", 14, "s");
  texto(w, b ? b.from + " → " + b.to : "Nenhum hoje", 13, "");
  if (b) texto(w, ate(b, true), 13, "");
  return w;
}

async function montar(d, fam) {
  const lista = abertas(d), n = lista.length;
  if (fam.indexOf("accessory") === 0) return bloqueio(lista, fam);
  const w = new ListWidget();
  w.backgroundColor = FUNDO;
  w.setPadding(14, 14, 12, 14);
  w.refreshAfterDate = new Date(Date.now() + 60 * 60000);

  // O foco escolhido no Parameter: a campanha aberta dessa rota ou, sem campanha, a situação dela.
  const temFoco = !!(FOCO.de || FOCO.para), focoAberto = temFoco ? lista.find(i => noFoco(i.from, i.to)) : null;
  const fora = d ? outras(d, lista) : [], comNoticia = fora.filter(o => o.ordem < 2);
  const focoFora = temFoco && !focoAberto ? fora.find(o => noFoco(o.de, o.para)) || { rota: (FOCO.de || "Livelo ou Esfera") + " → " + (FOCO.para || "qualquer programa"), frase: "Sem campanha", ordem: 2 } : null;
  const melhor = focoAberto || lista[0];
  if (focoAberto) { lista.splice(lista.indexOf(focoAberto), 1); lista.unshift(focoAberto); }

  if (fam === "small") {
    texto(w, temFoco ? "Seu foco" : "Bônus de pontos", 11, "s", CINZA);
    w.addSpacer(4);
    if (focoFora) {
      texto(w, focoFora.frase, 17, "b", focoFora.ordem === 2 ? TINTA : DESTAQUE, 2);
      texto(w, focoFora.rota, 13, "s", TINTA, 2);
      if (lista[0]) texto(w, "Hoje: " + lista[0].pct + "% " + lista[0].to, 11, "", CINZA);
    } else if (melhor) {
      texto(w, "até " + melhor.pct + "%", 26, "b", DESTAQUE);
      texto(w, melhor.from + " → " + melhor.to, 13, "s", TINTA, 2);
      texto(w, ate(melhor, true), 11, "", CINZA);
      if (melhor.url) w.url = melhor.url;
    } else texto(w, "Sem bônus hoje", 16, "b", TINTA, 2);
    w.addSpacer();
    texto(w, (n > 1 ? "+" + (n - 1) + " · " : "") + carimbo(d && d.at, true), 10, "", CINZA);
    return w;
  }

  cabecalho(w, d);
  if (!n) {
    if (fam === "medium") {
      w.addSpacer(6);
      texto(w, "Sem bônus hoje", 20, "b", TINTA);
      if (comNoticia.length) { w.addSpacer(6); linhasCurtas(w, comNoticia.slice(0, 3), 3); }
      else texto(w, d ? "Nova busca amanhã cedo." : "Abra com internet para carregar.", 13, "", CINZA);
      w.addSpacer();
      return w;
    }
    w.addSpacer(16);
    texto(w, "Sem bônus hoje", 22, "b", TINTA);
    texto(w, d ? "Nova busca amanhã cedo." : "Abra com internet para carregar.", 13, "", CINZA);
    if (fora.length) { w.addSpacer(18); linhasCurtas(w, fora, 8); }
    w.addSpacer();
    await assinatura(w);
    return w;
  }

  if (fam === "medium") {
    w.addSpacer(8);
    if (focoFora) { linhaCurta(w, { rota: "Seu foco: " + focoFora.rota, frase: focoFora.frase, ordem: focoFora.ordem === 2 ? 1 : focoFora.ordem }); w.addSpacer(8); }
    lista.slice(0, 2).forEach((i, k) => { if (k) w.addSpacer(8); linha(w, i, false); });
    if (n === 1 && !focoFora && comNoticia.length) { w.addSpacer(10); linhasCurtas(w, comNoticia.slice(0, 3), 3); }
    w.addSpacer();
    if (n > 2) texto(w, "+" + (n - 2) + (n === 3 ? " campanha" : " campanhas") + " no tamanho grande", 10, "", CINZA);
    return w;
  }

  // Grande: o cartão do maior bônus e a lista.
  w.addSpacer(8);
  const cartao = w.addStack();
  cartao.layoutVertically(); cartao.backgroundColor = BLOCO; cartao.cornerRadius = 14; cartao.setPadding(10, 12, 10, 12);
  const topo = cartao.addStack();
  topo.layoutHorizontally(); texto(topo, temFoco ? "Seu foco" : "Maior bônus hoje", 12, "", CINZA); topo.addSpacer();
  // No espaço que sobra entram as outras rotas: quanto menos campanha aberta, mais linhas cabem.
  const resto = fora.filter(o => o !== focoFora).slice(0, [6, 5, 4, 2, 1, 0, 0][n] || 0);
  if (focoFora) {
    texto(cartao, focoFora.frase, 26, "b", focoFora.ordem === 2 ? TINTA : DESTAQUE);
    texto(cartao, focoFora.rota, 15, "s", TINTA);
  } else {
    texto(cartao, "até " + melhor.pct + "%", 32, "b", DESTAQUE);
    texto(cartao, temFoco ? melhor.from + " → " + melhor.to : melhor.to, 15, "s", TINTA);
    if (melhor.note && n <= 3) texto(cartao, melhor.note, 12, "", CINZA, resto.length ? 1 : 2);
  }
  w.addSpacer(10);
  const cabem = n <= 3 ? 3 : 4;
  lista.slice(0, cabem).forEach((i, k) => { if (k) w.addSpacer(8); linha(w, i, false); });
  if (resto.length) { w.addSpacer(12); linhasCurtas(w, resto, 4); }
  w.addSpacer();
  await assinatura(w);
  return w;
}

const dados = await carregar();
const familia = config.widgetFamily || "large";
const widget = await montar(dados, familia);
if (config.runsInApp) await widget.presentLarge();
else Script.setWidget(widget);
Script.complete();

};
