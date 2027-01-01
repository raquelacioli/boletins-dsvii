// CONTEÚDO DO SITE: agravos e equipe. A lista de boletins fica em boletins/lista.json.

// Todos os agravos do site, com o desenho de cada um. Quem ainda não tem PDF aparece como "Em preparação".
const AGRAVOS = [
  ["Arboviroses", "arboviroses.svg"],
  ["Antirrábico", "antirrabico.svg"],
  ["Sífilis", "sifilis.svg"],
  ["Hanseníase", "hanseniase.svg"],
  ["Tuberculose", "tuberculose.svg"],
  ["Leptospirose", "leptospirose.svg"],
  ["Violência", "violencia.svg"],
  ["Óbito fetal e infantil", "obito-fetal-e-infantil.svg"],
];

// Educação Permanente: [título, texto curto, arquivo na pasta "educacao", data da versão].
// A imagem é o mesmo nome com .jpg. Ao trocar um arquivo, mude a data, para o navegador buscar o novo.
const APRESENTACOES = [
  ["Tuberculose", "Apresentação interativa com 15 telas, para usar com a equipe: gráficos, perguntas e um plano para imprimir.", "educacao/tuberculose.html", "2027-01-01-3"],
];

// Equipe: [nome, função, foto]. A foto vai na pasta "fotos", por exemplo "fotos/raquel.jpg".
const EQUIPE = [
  ["Fabiana Damo Bernart", "Gerente Geral do DS VII", "fotos/fabiana.jpg"],
  ["Polyana Alcantara", "Gerência Adjunta do DS VII", "fotos/polyana.jpg"],
  ["Andressa Lima Cavalcante", "Supervisão da Atenção Básica e Vigilância em Saúde", "fotos/andressa.jpg"],
  ["Fabio Diogo da Silva", "Chefe de Divisão Distrital de Vigilância à Saúde", "fotos/fabio.jpg"],
  ["Michele Diniz", "Coordenação de Vigilância Epidemiológica", "fotos/michele.jpg"],
  ["Raquel Acioli", "Sanitarista", "fotos/raquel.jpg"],
  ["Ana Beatriz", "Sanitarista", "fotos/ana-beatriz.jpg"],
  ["Maria Luiza", "Sanitarista", "fotos/maria-luiza.jpg"],
  ["Rita de Sá", "Enfermeira", "fotos/rita.jpg"],
  ["Nathália", "Enfermeira", "fotos/nathalia.jpg"],
  ["Wania Gomes", "Técnica da Vigilância Epidemiológica", "fotos/wania.jpg"],
  ["Débora", "Técnica da Vigilância Epidemiológica", "fotos/debora.jpg"],
  ["Thalyta Durval", "Técnica da Vigilância Epidemiológica", "fotos/thalyta.jpg"],
];
