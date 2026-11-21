// Interface do TDB Licenças. Fala só com o servidor local (mesma origem), com o token da sessão no cabeçalho.
// Nada de innerHTML com dados: tudo entra como texto.

const token = new URLSearchParams(location.hash.slice(1)).get("t") ?? "";
// Tira o token da barra de endereço (continua só na memória desta página).
history.replaceState(null, "", "/");

const $ = (id) => document.getElementById(id);
const PLATAFORMAS = { "download:linux-x64": "Linux", "download:windows-x64": "Windows", "download:macos": "macOS" };
const ESTADOS = { ativa: "Ativa", revogada: "Revogada", expirada: "Expirada" };

async function api(rota, corpo = {}) {
  const resposta = await fetch(`/api/${rota}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-TDB-Token": token },
    body: JSON.stringify(corpo),
  });
  const dados = await resposta.json().catch(() => ({ erro: "Resposta inválida do aplicativo." }));
  if (!resposta.ok) throw new Error(dados.erro ?? "Falha.");
  return dados;
}

function avisar(texto) {
  const el = $("aviso-geral");
  el.textContent = texto;
  el.hidden = !texto;
}

const data = (iso) => (iso ? new Date(iso).toLocaleDateString("pt-BR") : "—");

async function copiar(texto, botao) {
  try {
    await navigator.clipboard.writeText(texto);
    const antes = botao.textContent;
    botao.textContent = "Copiado";
    setTimeout(() => (botao.textContent = antes), 2000);
  } catch {
    avisar("Não foi possível copiar. Selecione o texto e copie manualmente.");
  }
}

async function carregarEstado() {
  const e = await api("estado");
  $("pasta").textContent = e.pasta;
  for (const el of document.querySelectorAll(".min-senha")) el.textContent = String(e.minSenha);
  $("estado").textContent = e.kid
    ? `Chave ${e.kid.slice(0, 10)}… · ${e.ativas} licença(s) ativa(s) de ${e.licencas} · pasta ${e.pasta}`
    : "Nenhuma chave administrativa ainda.";
  if (e.avisos.length) avisar(e.avisos.join(" "));
  $("sec-chave").hidden = !!e.kid;
  for (const id of ["sec-emitir", "sec-lista", "sec-publico"]) $(id).hidden = !e.kid;
  const caixa = $("plataformas");
  if (!caixa.childElementCount) {
    for (const p of e.plataformas) {
      const rotulo = document.createElement("label");
      const marca = document.createElement("input");
      marca.type = "checkbox";
      marca.value = p;
      marca.checked = p === "download:linux-x64";
      rotulo.append(marca, document.createTextNode(PLATAFORMAS[p] ?? p));
      caixa.append(rotulo);
    }
  }
  $("validade-data").max = new Date(Date.now() + e.maxDias * 86400000).toISOString().slice(0, 10);
  $("validade-data").min = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  if (e.kid) await Promise.all([carregarLista(), carregarPublico()]);
}

async function carregarLista() {
  const lista = await api("licencas");
  const corpo = $("tabela").querySelector("tbody");
  corpo.replaceChildren();
  $("lista-vazia").hidden = lista.length > 0;
  $("tabela").hidden = lista.length === 0;
  for (const l of lista) {
    const linha = document.createElement("tr");
    const quem = document.createElement("td");
    quem.textContent = l.nome || "sem anotação";
    if (l.email) {
      const mail = document.createElement("div");
      mail.className = "suave";
      mail.textContent = l.email;
      quem.append(mail);
    }
    const id = document.createElement("div");
    id.className = "suave";
    id.textContent = l.id.slice(0, 8);
    quem.append(id);
    const estado = document.createElement("td");
    estado.textContent = ESTADOS[l.estado] ?? l.estado;
    estado.className = `estado-${l.estado}`;
    if (l.motivo) estado.title = l.motivo;
    const validade = document.createElement("td");
    validade.textContent = `${data(l.emitida)} → ${data(l.expira)}`;
    const plataformas = document.createElement("td");
    plataformas.textContent = l.plataformas.map((p) => PLATAFORMAS[p] ?? p).join(", ");
    const acoes = document.createElement("td");
    const copiarBotao = document.createElement("button");
    copiarBotao.type = "button";
    copiarBotao.className = "secundario";
    copiarBotao.textContent = "Copiar código";
    copiarBotao.addEventListener("click", async () => {
      try {
        const r = await api("licenca", { id: l.id });
        await copiar(r.licenca, copiarBotao);
      } catch (e) {
        avisar(e.message);
      }
    });
    acoes.append(copiarBotao);
    if (l.estado === "ativa") {
      const revogar = document.createElement("button");
      revogar.type = "button";
      revogar.className = "perigo";
      revogar.textContent = "Revogar";
      revogar.addEventListener("click", () => pedirRevogacao(l));
      acoes.append(revogar);
    }
    linha.append(quem, estado, validade, plataformas, acoes);
    corpo.append(linha);
  }
}

async function carregarPublico() {
  const p = await api("publicas");
  $("jwks").value = p.jwks;
  $("revogadas").value = p.revogadas.join(",");
}

function pedirRevogacao(l) {
  const dialogo = $("dialogo-revogar");
  $("revogar-quem").textContent = `${l.nome || "Sem anotação"}${l.email ? ` (${l.email})` : ""} · ${l.id.slice(0, 8)}`;
  $("motivo").value = "";
  dialogo.onclose = async () => {
    if (dialogo.returnValue !== "sim") return;
    try {
      await api("revogar", { id: l.id, motivo: $("motivo").value });
      await carregarEstado();
    } catch (e) {
      avisar(e.message);
    }
  };
  dialogo.showModal();
}

// --- Conferência automática do código colado -----------------------------------------------------------------

let ultimaConferencia = "";
async function conferir() {
  const codigo = $("codigo").value.trim();
  const saida = $("conferencia");
  if (!codigo || codigo === ultimaConferencia) return;
  ultimaConferencia = codigo;
  saida.className = "suave";
  saida.textContent = "Conferindo…";
  try {
    const c = await api("conferir", { codigo });
    let texto = `✔ Assinatura válida. Pedido criado em ${data(c.criada)}${c.dias > 30 ? ` (há ${c.dias} dias)` : ""}.`;
    if (c.anteriores.length) {
      texto += ` Atenção: já há ${c.anteriores.length} licença(s) para este navegador (${c.anteriores.map((a) => a.nome || a.id.slice(0, 8)).join(", ")}).`;
    }
    saida.className = "ok";
    saida.textContent = texto;
  } catch (e) {
    saida.className = "erro";
    saida.textContent = e.message;
  }
}
$("codigo").addEventListener("input", () => setTimeout(conferir, 250));
$("codigo").addEventListener("blur", conferir);

$("validade").addEventListener("change", () => {
  $("validade-data").hidden = $("validade").value !== "data";
  $("validade-data").required = $("validade").value === "data";
});

// --- Formulários ----------------------------------------------------------------------------------------------

async function ocupado(botao, tarefa) {
  avisar("");
  botao.disabled = true;
  try {
    await tarefa();
  } catch (e) {
    avisar(e.message);
  } finally {
    botao.disabled = false;
  }
}

$("form-chave").addEventListener("submit", (ev) => {
  ev.preventDefault();
  ocupado(ev.submitter, async () => {
    await api("criar-chave", { senha: $("senha-nova").value, repetir: $("senha-repetir").value });
    $("senha-nova").value = $("senha-repetir").value = "";
    await carregarEstado();
  });
});

$("form-rotacao").addEventListener("submit", (ev) => {
  ev.preventDefault();
  if (!confirm("Criar uma chave nova? Depois será preciso atualizar a chave pública no site e no Netlify.")) return;
  ocupado(ev.submitter, async () => {
    await api("criar-chave", { senha: $("rot-senha").value, repetir: $("rot-repetir").value, rotacionar: true });
    $("rot-senha").value = $("rot-repetir").value = "";
    await carregarEstado();
  });
});

$("form-emitir").addEventListener("submit", (ev) => {
  ev.preventDefault();
  ocupado($("botao-emitir"), async () => {
    const plataformas = [...$("plataformas").querySelectorAll("input:checked")].map((i) => i.value);
    const porData = $("validade").value === "data";
    const r = await api("emitir", {
      codigo: $("codigo").value,
      senha: $("senha").value,
      dias: porData ? undefined : Number($("validade").value),
      ate: porData ? $("validade-data").value : undefined,
      plataformas,
      nome: $("nome").value,
      email: $("email").value,
    });
    $("senha").value = "";
    $("licenca").value = r.licenca;
    $("arquivo").textContent = r.arquivo;
    $("form-emitir").hidden = true;
    $("resultado").hidden = false;
    $("copiar").focus();
    await carregarEstado();
  });
});

$("copiar").addEventListener("click", () => copiar($("licenca").value, $("copiar")));
$("copiar-jwks").addEventListener("click", () => copiar($("jwks").value, $("copiar-jwks")));
$("copiar-revogadas").addEventListener("click", () => copiar($("revogadas").value, $("copiar-revogadas")));
$("nova").addEventListener("click", () => {
  for (const id of ["codigo", "nome", "email", "licenca"]) $(id).value = "";
  $("conferencia").textContent = "";
  ultimaConferencia = "";
  $("resultado").hidden = true;
  $("form-emitir").hidden = false;
  $("codigo").focus();
});
$("sair").addEventListener("click", async () => {
  try {
    await api("sair");
  } finally {
    document.body.replaceChildren(Object.assign(document.createElement("p"), { textContent: "TDB Licenças encerrado. Pode fechar esta aba.", className: "suave" }));
  }
});

if (!token) avisar("Sessão inválida. Abra pelo aplicativo TDB Licenças.");
else carregarEstado().catch((e) => avisar(e.message));
