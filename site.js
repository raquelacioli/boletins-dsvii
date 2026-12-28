{
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  // "publicado" pode ser 2026-12-28T18:40:00-03:00 ou 28/12/2026
  const iso = (b) => String(b.publicado).replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$2-$1");
  const dia = (b) => iso(b).slice(0, 10).split("-").reverse().join("/");
  // só aceita arquivos da pasta "boletins"; o ?v= faz o navegador buscar de novo um PDF corrigido
  const local = (f) => /^boletins\/[\w-]+\.(pdf|jpg)$/.test(f || "");
  const url = (b, f) => (local(f) ? `${f}?v=${encodeURIComponent(b.publicado)}` : f);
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
    $("#lista").innerHTML = v.map((b) => `<li><img src="imagens/${esc(desenho[b.agravo])}" alt=""><div><b>${esc(nome(b))}</b><span>${esc(b.periodo)}</span></div>${botoes(b)}</li>`).join("")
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

  $("#pessoas").innerHTML = EQUIPE.map(([n, f, foto]) => `<li>${foto ? `<img src="${esc(foto)}" alt="${esc(n)}">`
    : `<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M48 54c-20 0-32 12-34 42h68c-2-30-14-42-34-42z"/><circle cx="48" cy="36" r="18"/></svg>`}<b>${esc(n)}</b><span>${esc(f)}</span></li>`).join("");
}
