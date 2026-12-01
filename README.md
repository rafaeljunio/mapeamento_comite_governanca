# Rede de Comitês

Diagrama em átomo dos Comitês de Governança da Rede de Projetos. HTML, CSS e JavaScript puros, sem framework.

- **Núcleo:** Gestão Administrativa; os demais comitês orbitam ao redor.
- **Bolinhas:** cada pessoa do comitê (preenchida = Líder, tracejada = Suplente, vazada = Membro).
- **Clique em um comitê:** destaca-o e esmaece os demais.
- **Clique em uma pessoa:** abre o modal com função, escritório, e-mail (com botão de copiar) e outros comitês de que participa.

## Como executar
Abra `index.html` no navegador — tudo (estilos, dados e script) está nesse único arquivo.

## Personalização (dentro de `index.html`)
- `<style>` — tema claro/escuro e estilos.
- `window.MEMBROS_COMITES` — participantes (`comite`, `nome`, `escritorio`, `funcao`, `email`).
- `COMMITTEES` — nome, rótulo, cor e ângulo de cada comitê na órbita.
