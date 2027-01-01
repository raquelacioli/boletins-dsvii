# Como o portal publica um boletim no site

O site lê `boletins/lista.json` (uma lista JSON, UTF-8). Publicar é gravar, **num único commit** no ramo `main` do
repositório `raquelacioli/boletins-dsvii`, estes arquivos:

- `boletins/<agravo>-<ano>-se<NN>.pdf`, por exemplo `boletins/arboviroses-2026-se50.pdf`
- `boletins/<agravo>-<ano>-se<NN>.jpg`: primeira página do PDF, com cerca de 600 px de largura (opcional)
- `boletins/lista.json`: a lista atual com o boletim acrescentado

Nomes de arquivo: só letras sem acento, números, `-` e `_`. O site ignora qualquer caminho fora de `boletins/`.

| Campo | Exemplo | |
|---|---|---|
| `agravo` | `"Arboviroses"` | obrigatório; igual ao nome em `conteudo.js` |
| `titulo` | `"Arboviroses"` | obrigatório |
| `numero` | `"50"` | obrigatório; aparece como "nº 50/2026" |
| `ano` | `2026` | obrigatório; número |
| `periodo` | `"Semanas epidemiológicas 1 a 50, de 04/01 a 19/12/2026"` | obrigatório |
| `publicado` | `"2026-12-28T18:40:00-03:00"` | obrigatório; de preferência data e hora ISO 8601 em -03:00 (o site também aceita `28/12/2026`); ordena a lista |
| `arquivo` | `"boletins/arboviroses-2026-se50.pdf"` | obrigatório |
| `capa` | `"boletins/arboviroses-2026-se50.jpg"` | opcional |
| `destaques` | `[["491", "casos prováveis de dengue até a SE 50"]]` | opcional; até 3 pares |

Regras:
- `corrigido` (opcional, mesma forma do `publicado`): para trocar o PDF por uma correção sem levar o boletim ao destaque do topo. O navegador baixa o PDF novo do mesmo jeito.
- Mesmo `arquivo` já na lista: **substituir** a entrada (boletim corrigido), nunca duplicar. O `publicado` novo faz o navegador baixar o PDF novo.
- Ler a `lista.json` do GitHub na hora de publicar e partir desse commit. Se o ramo tiver mudado, ler de novo e repetir.
- Só vão ao site o PDF, a capa e a lista. Nunca banco, planilha ou cópia da série.

# Informes

`informes/lista.json` (lista JSON, criada pelo portal no primeiro informe) e, se houver anexo, `informes/<id>-<hora>.pdf`, num único commit.

| Campo | |
|---|---|
| `id`, `titulo`, `resumo`, `publicado` | obrigatórios; `publicado` é a data do primeiro envio, em ISO 8601 |
| `tipo` | `Alerta`, `Orientação`, `Nota técnica`, `Treinamento` ou `Aviso` |
| `agravo`, `notificar`, `assina` | textos opcionais |
| `acoes` | opcional; lista de frases, uma por ação |
| `link` | opcional; só `https://` |
| `validade` | opcional, `AAAA-MM-DD`; no dia seguinte o informe vai para "Informes anteriores" |
| `arquivo` | opcional; PDF na pasta `informes/` |
| `atualizado` | data da última correção |

Alertas em vigor aparecem também numa faixa vermelha no alto da página. Nunca publicar dado de paciente.
