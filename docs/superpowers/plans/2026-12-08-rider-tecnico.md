# Gerador de Riders Técnicos: Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** app de browser (Chrome) que desenha o stage plot à escala e gera o rider técnico completo em A4/PDF a partir de um único modelo, guardado num ficheiro `.rider`.

**Arquitetura:** um modelo de dados puro (`RiderDoc`) é a única fonte de verdade. Funções puras geram as quatro páginas do rider a partir dele (requisitos, vias, monição, plot). A interface (Preact) só edita o modelo através de ações de um store; a pré-visualização e a impressão renderizam as páginas geradas. O plot é SVG com `viewBox` em metros, por isso a escala é automática no ecrã e no papel.

**Stack:** Vite, TypeScript (strict), Preact, Vitest (lógica), Playwright (fumo ponta a ponta e PDF), `idb-keyval` (guardar o handle do ficheiro da biblioteca), File System Access API do Chrome.

**Spec:** `docs/superpowers/specs/2026-12-08-rider-tecnico-design.md`

## Restrições globais

- Browser alvo: Chrome. Nada tem de funcionar noutros browsers.
- Sem servidor, sem contas; tem de funcionar offline depois de aberta, a partir de um endereço seguro estável (https ou `localhost`).
- Ficheiro de rider: extensão `.rider`, conteúdo JSON legível, com `format: "rider"` e `version` numérica. O logo vai embebido (data URL).
- Ficheiro de biblioteca: extensão `.rider-lib`, JSON, com `format: "rider-lib"` e `version`.
- Unidades do modelo: metros e graus. Encaixe na grelha de 0,1 m.
- Páginas: A4. Página do plot em A4 horizontal, restantes em A4 vertical. Logo da banda no canto superior esquerdo de todas as páginas; número de página no rodapé.
- Ordem das páginas: 1 Requisitos (Palco, Estrados, Corrente, Outros), 2 Lista de Vias, 3 Monição, 4 Stage Plot.
- Colunas da lista de vias: `Via | Instrumento | MIC/D.I. | Tripé/Obs.`. Colunas da monição: `AUX | Músico | MIC/D.I. | Obs.`.
- Texto da interface e do rider em português de Portugal. Separador de intervalos de vias: "–" (meia-risca), por exemplo `1–14`, `25–26, 32`.
- Estilo do plot: opção C do canvas (https://claude.ai/artifact/R6QmRBZjzXwg4uQG28fFBL, artboard `IconesVias`): ícones vistos de cima, estrados tracejados com medidas, músicos como círculo escuro com iniciais, etiquetas laranja (`#e07a1f`) com as vias, faixa "FRENTE DO PALCO · PÚBLICO" e barra de escala de 1 m, cotas de boca de cena e fundo.
- Biblioteca por cópia: instanciar cria ids novos; nada liga a cópia à origem.
- Fora de âmbito: 3D, partilha, telemóvel. O modelo guarda `h` (altura) para o 3D futuro.

## Foco de revisão

Situações que nenhum teste de funcionalidade cobre e que mais provavelmente apanham o utilizador. Cada uma tem um teste na tarefa indicada.

1. **Ficheiro estragado ou de versão futura** ao abrir: mensagem clara, o rider aberto no ecrã fica intacto (Tarefa 1).
2. **Palco reduzido com objetos fora dos limites:** os objetos ficam, marcados a vermelho, nunca apagados nem movidos sozinhos (Tarefas 6 e 7).
3. **Apagar um músico com objetos e AUX:** os objetos ficam sem músico, a linha de monição desaparece, nada mais é apagado (Tarefa 6).
4. **Logo grande (por exemplo PNG de 8 MB):** reduzido ao importar para no máximo 600 px no lado maior, para o `.rider` não ficar pesado (Tarefa 10).
5. **Lista de vias longa (mais de 40 linhas):** continua numa segunda folha A4 com o cabeçalho da tabela repetido, sem linhas cortadas (Tarefa 9).

---

## Estrutura de ficheiros

Projeto em `/home/user/rider-app` (repositório git novo).

```
src/model/types.ts          tipos do modelo e da biblioteca
src/model/ids.ts            newId()
src/model/defaults.ts       newRider(), catálogo de tipos de objeto (medidas por omissão)
src/io/riderFile.ts         serialize/parse do .rider com validação de versão
src/io/libraryFile.ts       serialize/parse do .rider-lib
src/io/fs.ts                File System Access: abrir, guardar, guardar como, handle da biblioteca
src/io/logo.ts              reduzir imagem e devolver data URL
src/rider/channels.ts       lista de vias gerada e intervalos por objeto
src/rider/requirements.ts   página 1 (palco, estrados, corrente, outros)
src/rider/monitors.ts       tabela de monição e nota IEM
src/library/library.ts      instanciar e guardar itens (cópia)
src/state/store.ts          estado + ações + "dirty"
src/ui/App.tsx              layout: barra, paleta, editor, inspetor, separadores
src/ui/plot/PlotSvg.tsx     SVG do plot (usado no editor e na impressão)
src/ui/plot/icons.tsx       ícones vistos de cima por ObjectKind
src/ui/plot/StageEditor.tsx interação: arrastar, rodar, selecionar, encaixe
src/ui/Inspector.tsx        painel do objeto/músico selecionado
src/ui/ChannelTableEditor.tsx tabela de vias de um objeto
src/ui/ChannelOrderEditor.tsx ordem global, linhas soltas, cabeçalhos
src/ui/MusiciansEditor.tsx  músicos, monição, ordem dos AUX
src/ui/TextsEditor.tsx      notas e contacto
src/ui/LibraryPanel.tsx     biblioteca
src/ui/preview/RiderPages.tsx as 4 páginas para pré-visualização e impressão
src/ui/preview/print.css    @page e paginação
tests/unit/*.test.ts        Vitest
tests/e2e/*.spec.ts         Playwright
tests/fixtures/brasil-show.rider   exemplo completo (do PDF Brasil Show)
```

---

### Tarefa 1: Projeto, modelo e ficheiro `.rider`

**Ficheiros:**
- Criar: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx` (monta `<App/>` vazio), `src/model/types.ts`, `src/model/ids.ts`, `src/model/defaults.ts`, `src/io/riderFile.ts`
- Testes: `tests/unit/riderFile.test.ts`

**Interfaces:**
- Produz (em `types.ts`):
```ts
export type ObjectKind = 'riser'|'drums'|'percussion'|'keys'|'guitarAmp'|'bassAmp'|'pedalboard'|'vocalMic'|'horn'|'laptop'|'talkback'|'wedge'|'generic';
export interface ChannelRow { id: string; instrument: string; mic: string; stand: string }
export interface PowerItem { count: number; description: string }   // "Amp", "(tablet)", ""
export interface StageObject {
  id: string; kind: ObjectKind; label: string;
  x: number; y: number;          // centro, metros; x da esquerda, y do fundo do palco para a frente
  w: number; d: number; h: number; rotation: number;  // metros, graus
  musicianId: string | null; section: string; channelGroup: string;
  channels: ChannelRow[]; power: PowerItem[]; stands: number;
}
export interface Musician { id: string; name: string; role: string; initials: string;
  monitorType: string; monitorObs: string; ownMixer: boolean; section: string }
export interface LooseRow extends ChannelRow { group: string }
export interface RiderDoc {
  format: 'rider'; version: 1;
  band: { name: string; logo: string | null };
  stage: { width: number; depth: number };
  musicians: Musician[]; objects: StageObject[];
  looseRows: LooseRow[];
  channelOrder: string[];        // ids de ChannelRow e LooseRow, ordem global
  groupHeaders: boolean;
  auxOrder: string[];            // ids de Musician
  texts: { monitorNotes: string; contact: string };
}
```
- Produz: `newId(): string`; `newRider(name: string, width: number, depth: number): RiderDoc`; `KIND_DEFAULTS: Record<ObjectKind, {label: string; w: number; d: number; h: number; channelGroup: string}>` (estrado 2 x 2 x 0,5; bateria 2 x 2; teclado 1,4 x 0,4; amp 0,7 x 0,4; microfone 0,3 x 0,3; restantes à escolha do implementador).
- Produz: `serializeRider(doc: RiderDoc): string` (JSON indentado); `parseRider(text: string): RiderDoc` que lança `RiderFileError` com `message` em português.

- [ ] **Passo 1:** criar o projeto Vite + Preact + TS, Vitest e Playwright instalados; `npm test` corre Vitest; `git init` e primeiro commit.
- [ ] **Passo 2: testes que falham** em `riderFile.test.ts`:
  - `roundtrip`: `parseRider(serializeRider(doc))` igual a `doc` para um `newRider('Brasil Show', 10, 5)` com um objeto e um músico.
  - `rejeita JSON inválido`: `parseRider('{oops')` lança `RiderFileError` com mensagem `"O ficheiro está danificado ou não é um rider."`
  - `rejeita outro formato`: `{"format":"x"}` lança a mesma mensagem.
  - `rejeita versão futura`: `version: 2` lança `"Este rider foi criado numa versão mais recente da app."`
  - `channelOrder coerente`: ao ler, ids em `channelOrder` que não existem são removidos e linhas existentes em falta são acrescentadas no fim.
- [ ] **Passo 3:** correr `npx vitest run tests/unit/riderFile.test.ts`; esperado FAIL.
- [ ] **Passo 4:** implementar `types.ts`, `ids.ts`, `defaults.ts`, `riderFile.ts`.
- [ ] **Passo 5:** correr o mesmo comando; esperado PASS. Commit `feat: modelo e ficheiro .rider`.

### Tarefa 2: Lista de vias gerada

**Ficheiros:** criar `src/rider/channels.ts`; testes `tests/unit/channels.test.ts`

**Interfaces:**
- Consome: `RiderDoc`, `ChannelRow`, `LooseRow`.
- Produz:
```ts
export type ChannelLine =
  | { type: 'header'; group: string }
  | { type: 'row'; via: number; instrument: string; mic: string; stand: string; rowId: string; objectId: string | null };
export function buildChannelList(doc: RiderDoc): ChannelLine[];
export function channelRangesByObject(doc: RiderDoc): Map<string, string>;  // objectId -> "1–14" | "25–26, 32"
export function insertObjectRows(doc: RiderDoc, obj: StageObject): string[]; // nova channelOrder
```

- [ ] **Passo 1: testes que falham:**
  - `numera pela channelOrder`: 3 linhas por ordem `[b,a,c]` dão vias 1,2,3 com instrumentos b,a,c.
  - `cabeçalhos`: com `groupHeaders: true`, uma linha `header` antes de cada mudança de grupo (`channelGroup` do objeto ou `group` da linha solta); com `false`, nenhuma.
  - `intervalos`: objeto com linhas nas vias 25,26,32 dá `"25–26, 32"`; vias 1..14 dão `"1–14"`; uma só via `"34"`; objeto sem linhas não aparece no mapa.
  - `insertObjectRows`: as linhas de um objeto novo do grupo "Metais" entram a seguir à última linha existente desse grupo; se o grupo não existir, entram no fim.
- [ ] **Passo 2:** correr `npx vitest run tests/unit/channels.test.ts`; esperado FAIL.
- [ ] **Passo 3:** implementar.
- [ ] **Passo 4:** PASS. Commit `feat: lista de vias gerada`.

### Tarefa 3: Página 1 (requisitos)

**Ficheiros:** criar `src/rider/requirements.ts`; testes `tests/unit/requirements.test.ts`

**Interfaces:**
- Produz:
```ts
export interface RequirementsPage {
  stage: { width: number; depth: number };
  risers: { section: string; count: number; w: number; d: number; h: number }[];
  power: { section: string; lines: PowerItem[] }[];
  others: { section: string; text: string }[];   // "3 estantes", "1 estante"
}
export function buildRequirements(doc: RiderDoc): RequirementsPage;
export function formatPower(p: PowerItem): string;  // "1 ponto de energia Amp", "3 pontos de energia (tablet)"
export function formatMeters(n: number): string;    // 0.5 -> "0,5", 2 -> "2"
```
- Regras: estrados são os objetos `kind === 'riser'`, agrupados por `section` e medidas iguais. Corrente e estantes vêm dos objetos e, por secção, somam-se `count` com a mesma `description`; descrições diferentes ficam em linhas separadas. Ordem das secções: a da primeira ocorrência em `channelOrder`, secções sem vias no fim.

- [ ] **Passo 1: testes que falham** (valores do rider Brasil Show):
  - dois estrados `section: 'Metais'` 2 x 2 x 0,5 dão `{section:'Metais', count:2, w:2, d:2, h:0.5}`.
  - três objetos `horn` da secção "Metais" com `power: [{count:1, description:'(tablet)'}]` dão uma linha `{count:3, description:'(tablet)'}`; `formatPower` dela é `"3 pontos de energia (tablet)"`.
  - guitarra com `[{1,'Amp'},{1,'pedaleira'}]` dá duas linhas.
  - estantes 3 na secção Metais dão `"3 estantes"`; 1 dá `"1 estante"`; 0 não aparece.
  - `formatMeters(0.5) === "0,5"`.
- [ ] **Passo 2:** FAIL. **Passo 3:** implementar. **Passo 4:** PASS. Commit `feat: página de requisitos`.

### Tarefa 4: Monição e nota IEM

**Ficheiros:** criar `src/rider/monitors.ts`; testes `tests/unit/monitors.test.ts`

**Interfaces:**
- Produz:
```ts
export interface MonitorLine { aux: string; musician: string; type: string; obs: string }
export function buildMonitorTable(doc: RiderDoc): MonitorLine[];
export function buildIemNote(doc: RiderDoc): string;
```
- `buildMonitorTable`: uma linha por id em `auxOrder` (ids inexistentes ignorados), `aux` = `"AUX n"`, `musician` = `"Nome – Função"` (ou só a função se o nome estiver vazio), `obs` = `monitorObs`.
- `buildIemNote`: texto fixo `"Os in ears são trazidos pelos próprios músicos. A empresa de som deverá fornecer os sistemas IEM"` seguido de `", exceto para a X e Y dado terem mixer própria."` com as funções dos músicos `ownMixer`, juntas por ", " e " e "; sem nenhum, termina em `"."`.

- [ ] **Passo 1: testes que falham:** ordem dos AUX segue `auxOrder`; nota com Bateria e Keys 1 com mixer própria é exatamente `"Os in ears são trazidos pelos próprios músicos. A empresa de som deverá fornecer os sistemas IEM, exceto para a Bateria e Keys 1 dado terem mixer própria."`; sem `ownMixer` termina em `"sistemas IEM."`; músico sem nome dá `musician: "Percussão"`.
- [ ] **Passo 2:** FAIL. **Passo 3:** implementar. **Passo 4:** PASS. Commit `feat: monição e nota IEM`.

### Tarefa 5: Biblioteca por cópia e ficheiro `.rider-lib`

**Ficheiros:** criar `src/library/library.ts`, `src/io/libraryFile.ts`; testes `tests/unit/library.test.ts`

**Interfaces:**
- Produz:
```ts
export interface LibraryItem { id: string; name: string; object: Omit<StageObject,'id'|'x'|'y'|'musicianId'>; musician: Omit<Musician,'id'> | null }
export interface LibraryDoc { format: 'rider-lib'; version: 1; items: LibraryItem[]; musicians: (Omit<Musician,'id'> & { libId: string })[] }
export function instantiate(item: LibraryItem, x: number, y: number): { object: StageObject; musician: Musician | null };
export function toLibraryItem(obj: StageObject, musician: Musician | null, name: string): LibraryItem;
export function serializeLibrary(lib: LibraryDoc): string;
export function parseLibrary(text: string): LibraryDoc;   // mesmas mensagens de erro da Tarefa 1, adaptadas a "biblioteca"
```

- [ ] **Passo 1: testes que falham:**
  - `instantiate` dá ids novos ao objeto e a cada `ChannelRow`; duas instâncias do mesmo item não partilham ids.
  - alterar `channels` da instância não altera o `item` (cópia profunda).
  - `toLibraryItem` seguido de `instantiate` preserva medidas, vias, corrente, estantes e secção.
  - roundtrip de `serializeLibrary`/`parseLibrary`; versão 2 rejeitada.
- [ ] **Passo 2:** FAIL. **Passo 3:** implementar. **Passo 4:** PASS. Commit `feat: biblioteca por cópia`.

### Tarefa 6: Store e ações

**Ficheiros:** criar `src/state/store.ts`; testes `tests/unit/store.test.ts`

**Interfaces:**
- Consome: Tarefas 1, 2, 5.
- Produz: `createStore(doc: RiderDoc)` com `getState(): { doc: RiderDoc; dirty: boolean; selection: string | null }`, `subscribe(fn): () => void` e as ações:
  `setStage(width, depth)`, `addObject(kind, x, y)`, `addFromLibrary(item, x, y)`, `updateObject(id, patch)`, `moveObject(id, x, y)` (encaixa a 0,1 m), `rotateObject(id, deg)`, `removeObject(id)`, `addMusician(partial)`, `updateMusician(id, patch)`, `removeMusician(id)`, `setChannelOrder(ids)`, `addLooseRow(group)`, `updateRow(id, patch)`, `removeRow(id)`, `setAuxOrder(ids)`, `setTexts(patch)`, `setBand(patch)`, `select(id|null)`, `markSaved()`, `replaceDoc(doc)`.
- Produz: `isOutsideStage(obj: StageObject, stage): boolean` (usa os cantos do retângulo rodado).
- Toda a ação que muda `doc` põe `dirty = true`; `markSaved` e `replaceDoc` põem `false`. Acrescentar um músico acrescenta-o ao fim de `auxOrder`. Acrescentar objeto usa `insertObjectRows`. Remover objeto tira as suas linhas de `channelOrder`.

- [ ] **Passo 1: testes que falham:**
  - `moveObject(id, 1.234, 2.06)` guarda `x: 1.2, y: 2.1`.
  - `removeMusician` com 2 objetos associados: objetos continuam com `musicianId: null`; id sai de `auxOrder` (Foco de revisão 3).
  - `setStage(6, 4)` com um objeto em x 8: o objeto continua em x 8 e `isOutsideStage` é `true` (Foco de revisão 2).
  - `removeObject` tira as linhas de `channelOrder`; `addObject('drums', …)` sem vias não altera `channelOrder`.
  - `dirty` passa a `true` após `updateObject` e a `false` após `markSaved`.
- [ ] **Passo 2:** FAIL. **Passo 3:** implementar (store simples com subscribe; um hook `useStore` para Preact). **Passo 4:** PASS. Commit `feat: store e ações`.

### Tarefa 7: Plot em SVG e editor de palco

**Ficheiros:** criar `src/ui/plot/PlotSvg.tsx`, `src/ui/plot/icons.tsx`, `src/ui/plot/StageEditor.tsx`, `src/ui/App.tsx` (layout com paleta à esquerda, palco ao centro, inspetor à direita, separadores "Palco", "Vias", "Monição", "Textos", "Pré-visualização"); testes `tests/e2e/stage.spec.ts`, `tests/unit/plot.test.tsx`

**Interfaces:**
- Consome: `store`, `channelRangesByObject`, `isOutsideStage`, `KIND_DEFAULTS`.
- Produz: `<PlotSvg doc={RiderDoc} mode="edit"|"print" selection?={string|null} />`. `viewBox` em metros com margem para cotas; no modo `print` sem grelha de seleção mas com grelha de 1 m clara, cotas, faixa de frente do palco e barra de escala. Objetos fora do palco com contorno vermelho em modo `edit`.
- Ícones por `ObjectKind` desenhados à medida real (`w` x `d`) dentro de um `<g transform="translate rotate">`; estrados primeiro (por baixo), depois restantes; etiqueta laranja das vias junto ao objeto; músico associado como círculo com `initials` e rótulo `label`.
- Interação: arrastar da paleta cria objeto onde se larga; arrastar move (encaixe 0,1 m); pega de rotação roda em passos de 15° (Shift: livre); Delete remove o selecionado.

- [ ] **Passo 1: teste unitário que falha** em `plot.test.tsx`: renderizar `PlotSvg` do fixture com um objeto bateria com vias 1..14 contém um `<text>` com `1–14`; um palco 10 x 5 tem `viewBox` cuja largura útil é 10.
- [ ] **Passo 2: teste e2e que falha** em `stage.spec.ts`: criar rider 10 x 5, arrastar "Bateria" da paleta para o palco, o objeto aparece; arrastá-lo 1 m para a direita altera `x` em 1,0 (lido pelo inspetor); reduzir palco para 4 x 3 deixa o objeto com contorno vermelho.
- [ ] **Passo 3:** correr `npx vitest run tests/unit/plot.test.tsx` e `npx playwright test tests/e2e/stage.spec.ts --trace off`; esperado FAIL.
- [ ] **Passo 4:** implementar.
- [ ] **Passo 5:** PASS em ambos. Commit `feat: plot SVG e editor de palco`.

### Tarefa 8: Inspetor e editores de tabelas e textos

**Ficheiros:** criar `src/ui/Inspector.tsx`, `src/ui/ChannelTableEditor.tsx`, `src/ui/ChannelOrderEditor.tsx`, `src/ui/MusiciansEditor.tsx`, `src/ui/TextsEditor.tsx`, `src/ui/LibraryPanel.tsx`; teste `tests/e2e/editors.spec.ts`

**Interfaces:**
- Consome: ações do store; `buildChannelList`, `buildMonitorTable`; `instantiate`, `toLibraryItem`.
- Inspetor do objeto: nome, músico (escolher ou criar), secção, grupo de vias, medidas e altura em metros, posição e rotação, tabela de vias (acrescentar, apagar, reordenar por arrasto), corrente (linhas `count` + descrição), estantes, botão "Guardar na biblioteca".
- Separador "Vias": lista global gerada, reordenável por arrasto de linhas; botão "Linha solta" (Talkback, Reserva); interruptor "Cabeçalhos de grupo".
- Separador "Monição": músicos com nome, função, iniciais, tipo de monição, observações, "mixer própria"; reordenar AUX.
- Separador "Textos": notas de monição, contacto, nome da banda, logo.
- Painel da biblioteca: lista de itens; arrastar para o palco usa `addFromLibrary`.

- [ ] **Passo 1: teste e2e que falha:** pôr bateria, abrir inspetor, acrescentar 2 linhas ("Bombo (In)", "Mic", "Tripé") e ("Tarola", "Mic", "Tripé"); no separador "Vias" aparecem como vias 1 e 2; arrastar a 2 para cima troca a numeração; no plot a etiqueta mostra `1–2`; guardar na biblioteca e arrastar de novo para o palco cria uma segunda bateria com as mesmas 2 linhas (vias 3 e 4).
- [ ] **Passo 2:** correr `npx playwright test tests/e2e/editors.spec.ts --trace off`; FAIL.
- [ ] **Passo 3:** implementar.
- [ ] **Passo 4:** PASS. Commit `feat: inspetor e editores`.

### Tarefa 9: Pré-visualização e impressão A4

**Ficheiros:** criar `src/ui/preview/RiderPages.tsx`, `src/ui/preview/print.css`; teste `tests/e2e/print.spec.ts`; fixture `tests/fixtures/brasil-show.rider` (transcrição completa do rider Brasil Show: palco 10 x 5, estrados, 36 vias, 11 AUX, notas; contacto com valores fictícios)

**Interfaces:**
- Consome: `buildRequirements`, `buildChannelList`, `buildMonitorTable`, `buildIemNote`, `PlotSvg mode="print"`.
- `RiderPages` desenha as 4 páginas na ordem das Restrições globais. Cada página: logo (máx. 35 mm de altura) no canto superior esquerdo, título centrado (nome da banda e "RIDER TÉCNICO" na página 1; "Lista de Vias", "Monição", "Stage Plot" nas outras), número no rodapé.
- `print.css`: `@page portrait { size: A4 portrait; margin: 15mm }`, `@page landscape { size: A4 landscape; margin: 12mm }`; páginas 1 a 3 com `page: portrait`, página 4 com `page: landscape`; `break-before: page` entre páginas; tabela de vias com `thead { display: table-header-group }` e `tr { break-inside: avoid }`. Na impressão esconde-se tudo menos `RiderPages`.
- Botão "Imprimir / PDF" chama `window.print()`.

- [ ] **Passo 1: teste e2e que falha** em `print.spec.ts`: abrir o fixture, gerar PDF com `page.pdf({ preferCSSPageSize: true })`; o PDF tem 4 páginas; a página 4 é horizontal (largura > altura); o texto contém `"Voz – Cláudia (Cantora)"`, `"3 pontos de energia (tablet)"` e `"1–14"`.
- [ ] **Passo 2: teste e2e que falha (Foco de revisão 5):** fixture com 45 linhas de vias dá 5 páginas, e o cabeçalho `"Instrumento"` aparece nas páginas 2 e 3.
- [ ] **Passo 3:** correr `npx playwright test tests/e2e/print.spec.ts --trace off`; FAIL.
- [ ] **Passo 4:** implementar.
- [ ] **Passo 5:** PASS. Abrir o PDF gerado e comparar visualmente com `Rider_Tecnico_2026.pdf`; o resultado não pode ter pior aspeto (anti-objetivo da spec). Commit `feat: pré-visualização e impressão A4`.

### Tarefa 10: Ficheiros no disco, logo e aviso de saída

**Ficheiros:** criar `src/io/fs.ts`, `src/io/logo.ts`; modificar `src/ui/App.tsx` (barra: Novo, Abrir, Guardar, Guardar como, Biblioteca, Imprimir); testes `tests/unit/logo.test.ts`, `tests/e2e/files.spec.ts`

**Interfaces:**
- Produz (`fs.ts`): `openRider(): Promise<{ doc: RiderDoc; handle: FileSystemFileHandle }>`, `saveRider(doc, handle | null): Promise<FileSystemFileHandle>` (sem handle pede local, extensão `.rider`), `saveRiderAs(doc)`, `getLibraryHandle(): Promise<FileSystemFileHandle | null>` (guardado com `idb-keyval`; pede de novo permissão com `requestPermission({mode:'readwrite'})` se o Chrome a perdeu), `chooseLibraryFile()`, `loadLibrary()`, `saveLibrary(lib)` (chamada sempre que a biblioteca muda).
- Produz (`logo.ts`): `downscaleLogo(file: Blob, maxSide = 600): Promise<string>` (data URL PNG).
- "Novo" pergunta nome da banda, boca de cena e fundo em metros.
- Erros de `parseRider` mostram a mensagem em diálogo e não substituem o documento aberto (Foco de revisão 1).
- `beforeunload` pede confirmação quando `dirty`. "Abrir" e "Novo" também pedem confirmação quando `dirty`.

- [ ] **Passo 1: teste unitário que falha:** `downscaleLogo` de uma imagem 4000 x 2000 devolve data URL de imagem 600 x 300 (Foco de revisão 4; correr em ambiente com canvas, por exemplo Vitest em modo browser ou teste Playwright).
- [ ] **Passo 2: teste e2e que falha** em `files.spec.ts` (substituir `showOpenFilePicker`/`showSaveFilePicker` por stubs em memória com `page.addInitScript`): abrir o fixture, alterar o nome de um objeto, guardar escreve no mesmo handle; abrir um ficheiro com texto `{oops` mostra `"O ficheiro está danificado ou não é um rider."` e o rider anterior continua no ecrã; com alterações por guardar, `beforeunload` é registado.
- [ ] **Passo 3:** FAIL. **Passo 4:** implementar. **Passo 5:** PASS. Commit `feat: ficheiros, logo e aviso de saída`.

### Tarefa 11: Build, offline e publicação

**Ficheiros:** modificar `vite.config.ts` (PWA com `vite-plugin-pwa` para cache offline), `README.md` (como abrir, onde ficam os ficheiros)

- [ ] **Passo 1:** `npm run build` sem erros; `npx vite preview` e, com a rede desligada no Playwright (`context.setOffline(true)`) depois da primeira visita, a app volta a abrir (teste `tests/e2e/offline.spec.ts`).
- [ ] **Passo 2:** correr todos os testes: `npx vitest run` e `npx playwright test --trace off`; tudo PASS.
- [ ] **Passo 3:** publicar a pasta `dist` num alojamento estático https (GitHub Pages ou equivalente) **só depois de o Nuno escolher onde**; até lá, `npm run preview` em `localhost` cumpre a restrição de endereço seguro.
- [ ] **Passo 4:** commit `chore: build offline e instruções`.
