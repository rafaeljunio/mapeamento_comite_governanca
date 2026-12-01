# Rede de Comitês

Diagrama em átomo dos Comitês de Governança da Rede de Projetos. HTML, CSS e JavaScript puros, sem framework.

- **Núcleo:** Gestão Administrativa; os demais comitês orbitam ao redor.
- **Bolinhas:** cada pessoa do comitê (preenchida = Líder, tracejada = Suplente, vazada = Membro).
- **Clique em um comitê:** destaca-o e esmaece os demais.
- **Clique em uma pessoa:** abre o modal com função, escritório, e-mail (com botão de copiar) e outros comitês de que participa.

## Como executar
Abra `index.html` no navegador, ou sirva a pasta: `python3 -m http.server 8000` e acesse `http://localhost:8000`.

## Arquivos
- `data.js` — participantes (`comite`, `nome`, `escritorio`, `funcao`, `email`).
- `app.js` — comitês (nome, rótulo, cor, ângulo na órbita) e geometria no topo do arquivo.
- `styles.css` — tema claro/escuro e estilos.
