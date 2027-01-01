{
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  // "publicado" pode ser 2026-12-28T18:40:00-03:00 ou 28/12/2026
  const iso = (b) => String(b.publicado).replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$2-$1");
  const dia = (b) => iso(b).slice(0, 10).split("-").reverse().join("/");
  // só aceita arquivos da pasta "boletins"; o ?v= faz o navegador buscar de novo um PDF corrigido
  const local = (f) => /^boletins\/[\w-]+\.(pdf|jpg)$/.test(f || "");
  const url = (b, f) => (local(f) ? `${f}?v=${encodeURIComponent(b.corrigido || b.publicado)}` : f);
  const desenho = Object.fromEntries(AGRAVOS);
  const nome = (b) => `${b.titulo}, nº ${b.numero}/${b.ano}`;
  const botoes = (b) => `<div class="botoes"><a class="botao" href="${esc(url(b, b.arquivo))}" target="_blank" rel="noopener" aria-label="Abrir o PDF: ${esc(nome(b))}">Abrir o PDF</a>
    <a class="botao claro" href="${esc(url(b, b.arquivo))}" download="${esc(b.arquivo.startsWith("data:") ? "boletim.pdf" : b.arquivo.split("/").pop())}" aria-label="Baixar: ${esc(nome(b))}">Baixar</a></div>`;

  const mostra = (dados) => {
  const lista = dados.sort((a, b) => iso(b).localeCompare(iso(a)));
  const u = lista[0];
  $("#ultimo").hidden = !u;
  if (u) $("#ultimo").innerHTML = `
    ${u.capa ? `<a class="capa" href="${esc(url(u, u.arquivo))}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${esc(url(u, u.capa))}" alt=""></a>` : ""}
    <div><p class="nota">Boletim mais recente, publicado em ${esc(dia(u))}</p><h3>${esc(nome(u))}</h3><p>${esc(u.periodo)}</p>
    <dl>${(u.destaques || []).map(([n, t]) => `<div><dt>${esc(n)}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl>${botoes(u)}</div>`;

  let agravo = "";
  const desenha = () => {
    $("#agravos").innerHTML = AGRAVOS.map(([a, img]) => {
      const n = lista.filter((b) => b.agravo === a).length;
      return `<button type="button" data-a="${esc(a)}" aria-pressed="${a === agravo}" ${n ? "" : "disabled"}><img src="imagens/${esc(img)}" alt=""><b>${esc(a)}</b>
        <span>${n ? `${n} ${n > 1 ? "boletins" : "boletim"}` : "Em preparação"}</span></button>`;
    }).join("");
    const ano = $("#ano").value;
    const v = lista.filter((b) => (!agravo || b.agravo === agravo) && (!ano || String(b.ano) === ano));
    $("#titulo-lista").textContent = agravo ? `Boletins: ${agravo}` : "Todos os boletins";
    $("#todos").hidden = !agravo;
    $("#lista").innerHTML = v.map((b) => `<li><img src="imagens/${esc(desenho[b.agravo])}" alt=""><div><b>${esc(nome(b))}</b><span>${esc(b.periodo)}${b.corrigido ? `. Corrigido em ${br(b.corrigido)}` : ""}</span></div>${botoes(b)}</li>`).join("")
      || "<li>Nenhum boletim por aqui ainda.</li>";
  };
  const anos = [...new Set(lista.map((b) => b.ano))].sort((a, b) => b - a);
  $("#ano").innerHTML = '<option value="">Todos os anos</option>' + anos.map((a) => `<option>${a}</option>`).join("");
  $("#ano").onchange = desenha;
  $("#agravos").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    agravo = agravo === b.dataset.a ? "" : b.dataset.a;
    desenha();
    [...document.querySelectorAll("#agravos button")].find((x) => x.dataset.a === b.dataset.a).focus();
  };
  $("#todos").onclick = () => { agravo = ""; desenha(); };
  desenha();
  };

  // window.BOLETINS só existe no modelo de um arquivo só; no site, a lista vem de boletins/lista.json
  if (window.BOLETINS) mostra(window.BOLETINS);
  else fetch("boletins/lista.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => mostra(d.filter((b) => local(b.arquivo))))
    .catch(() => { $("#ultimo").textContent = "Não foi possível carregar os boletins. Atualize a página em alguns minutos."; });

  // ---------------------------------------------------------------- informes (informes/lista.json, escrita pelo portal)
  const TIPOS = { "Alerta": "alerta", "Orientação": "orientacao", "Nota técnica": "nota-tecnica", "Treinamento": "treinamento", "Aviso": "aviso-tipo" };
  const br = (d) => String(d).slice(0, 10).split("-").reverse().join("/");
  const linhas = (t) => esc(t).replace(/&#13;/g, "").replace(/&#10;|\n/g, "<br>");
  const anexo = (f) => /^informes\/[\w-]+\.pdf$/.test(f || "");
  const externo = (l) => /^https:\/\/[^\s"'<>]+$/.test(l || "");
  const ancora = (i) => `informe-${String(i.id).replace(/[^\w-]/g, "")}`;
  const informe = (i) => {
    const pagina = `${location.origin}${location.pathname}#${ancora(i)}`;
    const zap = `https://wa.me/?text=${encodeURIComponent(`${i.tipo} da Vigilância do DS VII: ${i.titulo}\n${pagina}`)}`;
    return `<article class="informe ${TIPOS[i.tipo] || ""}" id="${ancora(i)}">
      <p class="selo"><b>${esc(i.tipo)}</b> ${esc(i.agravo || "")}</p><h3>${esc(i.titulo)}</h3><p>${linhas(i.resumo)}</p>
      ${(i.acoes || []).length ? `<h4>O que a equipe precisa fazer</h4><ol>${i.acoes.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>` : ""}
      ${i.notificar ? `<p><b>Notificação e contato:</b> ${linhas(i.notificar)}</p>` : ""}
      <div class="botoes">${anexo(i.arquivo) ? `<a class="botao" href="${esc(i.arquivo)}" target="_blank" rel="noopener">Abrir o PDF</a>` : ""}
      ${externo(i.link) ? `<a class="botao claro" href="${esc(i.link)}" target="_blank" rel="noopener">Ver o documento oficial</a>` : ""}
      <a class="botao claro" href="${esc(zap)}" target="_blank" rel="noopener">Enviar no WhatsApp</a></div>
      <p class="nota">Publicado em ${br(i.publicado)}${i.atualizado ? `, corrigido em ${br(i.atualizado)}` : ""}${i.validade ? `. Vale até ${br(i.validade)}` : ""}${i.assina ? `. ${esc(i.assina)}` : ""}</p></article>`;
  };
  const mostraInformes = (dados) => {
    const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Recife" });
    const ordem = dados.filter((i) => i && i.id && i.titulo && i.resumo && i.publicado).sort((a, b) => String(b.publicado).localeCompare(String(a.publicado)));
    if (!ordem.length) return;
    const vale = (i) => !i.validade || i.validade >= hoje;
    const alertas = ordem.filter((i) => vale(i) && i.tipo === "Alerta");
    const vigentes = [...alertas, ...ordem.filter((i) => vale(i) && i.tipo !== "Alerta")];
    const antigos = ordem.filter((i) => !vale(i));
    $("#informes").hidden = $("#menu-informes").hidden = false;
    $("#vigentes").innerHTML = vigentes.map(informe).join("") || "<p>Nenhum informe em vigor no momento.</p>";
    $("#anteriores").hidden = !antigos.length;
    $("#anteriores div").innerHTML = antigos.map(informe).join("");
    $("#alerta").hidden = !alertas.length;
    $("#alerta").innerHTML = alertas.map((i) => `<a href="#${ancora(i)}"><b>Alerta</b> <span>${esc(i.titulo)}</span></a>`).join("");
    // link recebido no WhatsApp: o informe só existe agora, então rola até ele
    const alvo = location.hash.startsWith("#informe") && document.getElementById(location.hash.slice(1));
    if (alvo) {
      if (alvo.closest("details")) $("#anteriores").open = true;
      alvo.scrollIntoView();
    }
  };
  // 404 = ainda não há informes; a seção continua escondida
  if (window.INFORMES) mostraInformes(window.INFORMES);
  else if (!window.BOLETINS) fetch("informes/lista.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : []))
    .then(mostraInformes)
    .catch(() => {});

  $("#apresentacoes").innerHTML = APRESENTACOES.map(([t, texto, arq, v]) => {
    const f = `${arq}?v=${encodeURIComponent(v)}`;
    return `<li><a href="${esc(f)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${esc(f.replace(".html", ".jpg"))}" alt=""></a>
      <div><h3>${esc(t)}</h3><p>${esc(texto)}</p><div class="botoes"><a class="botao" href="${esc(f)}" target="_blank" rel="noopener" aria-label="Abrir a apresentação: ${esc(t)}">Abrir a apresentação</a>
      <a class="botao claro" href="${esc(f)}" download="Educacao_Permanente_${esc(arq.split("/").pop())}" aria-label="Baixar a apresentação: ${esc(t)}">Baixar</a>
      <a class="botao claro" href="${esc(f.replace(".html", ".pptx"))}" download="Educacao_Permanente_${esc(arq.split("/").pop().replace(".html", ".pptx"))}" aria-label="Baixar em PowerPoint: ${esc(t)}">Baixar em PowerPoint</a></div></div></li>`;
  }).join("");

  $("#pessoas").innerHTML = EQUIPE.map(([n, f, foto]) => `<li>${foto ? `<img src="${esc(foto)}" alt="${esc(n)}">`
    : `<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M48 54c-20 0-32 12-34 42h68c-2-30-14-42-34-42z"/><circle cx="48" cy="36" r="18"/></svg>`}<b>${esc(n)}</b><span>${esc(f)}</span></li>`).join("");
}
