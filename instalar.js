// Bônus de Pontos · Digital Press BR
const fm = FileManager.local();
const arq = fm.joinPath(fm.libraryDirectory(), "bonuspontos.js");
try {
  const r = new Request("https://raw.githubusercontent.com/digitalpressbr/bonus-pontos/main/modulo.js");
  r.timeoutInterval = 15;
  const c = await r.loadString();
  if (c.includes("module.exports")) fm.writeString(arq, c);
} catch (e) {}
let m;
try { m = importModule(arq); } catch (e) { m = importModule("bonuspontos"); }
await m.rodar(args, config);
