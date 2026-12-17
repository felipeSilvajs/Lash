// Cole em: planilha > Extensões > Apps Script
const HORAS = ["09:00","10:30","13:00","14:30","16:00","17:30"];
const DURACAO = {"Extensão de cílios fio a fio":120,"Volume russo":150,"Manutenção de cílios":60,"Manicure":45,"Pedicure":45,"Alongamento em gel":150};

function aba() {
  const p = SpreadsheetApp.getActiveSpreadsheet();
  let a = p.getSheetByName("Reservas");
  if (!a) {
    a = p.insertSheet("Reservas");
    a.getRange("A:G").setNumberFormat("@");
    a.appendRow(["data","hora","inicio","fim","nome","telefone","servicos"]);
  }
  return a;
}
function resposta(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function lista() {
  return aba().getDataRange().getDisplayValues().slice(1)
    .map(l => ({data: l[0], inicio: Number(l[2]), fim: Number(l[3])}));
}
// devolve só os intervalos ocupados, sem nomes nem telefones
function doGet() { return resposta({ok: true, ocupados: lista()}); }

function doPost(e) {
  const trava = LockService.getScriptLock();
  trava.waitLock(20000);
  try {
    const p = JSON.parse(e.postData.contents);
    const quando = new Date(p.data + "T" + p.hora + ":00-03:00");
    const nome = String(p.nome).replace(/^[=+\-@\s]+/, "").slice(0, 80);
    const tel = String(p.tel).replace(/\D/g, "").slice(0, 13);
    const valido = HORAS.indexOf(p.hora) >= 0 && quando > new Date() &&
      new Date(p.data + "T12:00:00Z").getUTCDay() !== 0 && nome && tel.length >= 10 &&
      p.servicos.length && p.servicos.every(s => DURACAO.hasOwnProperty(s));
    if (!valido) return resposta({ok: false, erro: "Dados inválidos. Recarregue a página."});
    const [h, m] = p.hora.split(":").map(Number);
    const inicio = h * 60 + m;
    const fim = inicio + p.servicos.reduce((t, s) => t + DURACAO[s], 0);
    if (lista().some(o => o.data === p.data && inicio < o.fim && fim > o.inicio))
      return resposta({ok: false, erro: "Esse horário acabou de ser ocupado. Escolha outro."});
    aba().appendRow([p.data, p.hora, String(inicio), String(fim), nome, tel, p.servicos.join(", ")]);
    SpreadsheetApp.flush();
    return resposta({ok: true});
  } finally {
    trava.releaseLock();
  }
}
