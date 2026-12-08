# Rider Técnico

App de browser (Chrome) para desenhar o stage plot à escala e gerar o rider técnico completo
(requisitos, lista de vias, monição e stage plot) em A4 ou PDF.

## Usar

- **Novo:** pede o nome da banda e as medidas do palco (boca de cena e fundo, em metros).
- **Palco:** arrasta objetos da lista para o palco (ou clica para pôr ao centro). Clica num objeto para editar
  medidas, músico, vias, corrente e estantes. `Delete` apaga o objeto selecionado.
- **Vias:** ordem final da lista de vias, linhas soltas (Talkback, Reserva) e cabeçalhos de grupo.
- **Monição:** músicos, tipo de monição, ordem dos AUX e "mixer própria" (gera a nota sobre IEM).
- **Textos:** nome da banda no rider, logo e contacto.
- **Pré-visualização:** as 4 páginas; "Imprimir / PDF" abre a impressão do Chrome (escolher "Guardar como PDF").
- **Abrir / Guardar / Guardar como** (`Ctrl+S`): ficheiros `.rider` no disco. Guardar grava por cima do ficheiro aberto.
- **Biblioteca:** liga-se uma vez a um ficheiro `.rider-lib`; grava sozinha sempre que guardas um objeto.

## Desenvolver

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # testes unitários (Vitest)
npm run e2e          # testes no browser (Playwright)
npm run build        # versão final em dist/ (funciona offline depois da primeira visita)
```

A app precisa de um endereço seguro (https ou localhost) para o Chrome deixar gravar diretamente nos ficheiros.
