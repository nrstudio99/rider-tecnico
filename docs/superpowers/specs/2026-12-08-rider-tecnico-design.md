# Gerador de Riders Técnicos com Stage Plot à escala

Data: 2026-12-08
Estado: revisto, para aprovação

## 1. Intenção e porquê

O Nuno toca em várias bandas (por exemplo Whitney Tribute e Brasil Show) e é sempre ele quem faz e mantém os riders técnicos. Hoje faz tudo em PowerPoint/Word. A parte mais dolorosa é o stage plot: desenhar o palco e os objetos à escala obriga a converter metros em medidas de diapositivo à mão (ou a pedir ajuda a um assistente de IA dentro do PowerPoint). É lento e chato, e cada alteração repete o trabalho.

Ao analisar os dois riders atuais encontrámos um segundo problema: as quatro páginas são mantidas separadamente e já estão incoerentes entre si (amplificador de baixo pedido na corrente mas ausente no plot; nota sobre "mixer própria" que contradiz a tabela de monição; músicos que pedem corrente mas não aparecem no plot; plots sem indicação da frente do palco nem cotas).

A app resolve as duas coisas: desenhar o palco com medidas reais, e gerar o rider a partir de um único modelo (palco, objetos, músicos), para que as páginas não se contradigam.

## 2. Utilizador e contexto

- Um único utilizador (o Nuno). Ninguém mais edita riders.
- Usa no computador, num browser moderno (Chrome ou Safari).
- Várias bandas, com músicos e equipamento em comum entre elas (o mesmo baterista, o mesmo kit de bateria com as mesmas 14 vias).

## 3. Objetivos

1. Definir o palco em metros (boca de cena x fundo) e colocar objetos à escala real, arrastando, rodando e alinhando sem contas.
2. Gerar um rider técnico em PDF/impressão, em A4, com o logo da banda no canto superior esquerdo de cada página, com a mesma estrutura dos riders atuais (ver secção 6).
3. A lista de vias, a tabela de monição, a corrente, as estantes e os estrados são gerados a partir dos objetos do plot e dos músicos; nunca há duas fontes para o mesmo dado.
4. Guardar cada rider num ficheiro que se reabre e edita mais tarde.
5. Biblioteca reutilizável de músicos e de objetos configurados (por exemplo "Bateria Virgílio" com as suas 14 vias).

**Critério de sucesso:** refazer o rider do Brasil Show na app demora menos do que demorou no PowerPoint, e ajustar um rider existente para um concerto (mudar o tamanho do palco, tirar a percussão, trocar um músico) demora poucos minutos e deixa todas as páginas coerentes.

## 4. Não objetivos (fora desta versão)

- Vista 3D e rotação 360º. Foi pedida, mas só serve ao próprio Nuno e não aparece no A4. Fica para uma segunda fase. O modelo de dados guarda já a altura dos estrados e objetos para que o 3D possa entrar sem migração.
- Contas, nuvem, partilha ou edição por várias pessoas.
- Uso em telemóvel (a app não precisa de funcionar bem em ecrãs pequenos).
- Secções de rider de hospitalidade, PA ou luz. Se forem precisas, entram como texto livre (ver 6.5), não como funcionalidade própria.
- Ligação viva entre biblioteca e bandas (ver 7.3).

## 5. Anti-objetivos (falha mesmo que "funcione")

- Ser mais lenta ou mais trabalhosa do que o PowerPoint para o caso normal.
- Um plot impresso que não esteja à escala, ou que não indique a frente do palco.
- Um PDF com pior aspeto ou menos legível do que os riders atuais.
- Perder trabalho: um ficheiro que deixa de abrir, ou alterações perdidas por fechar o separador.

## 6. O rider gerado (o que sai em A4)

Estrutura igual à dos riders atuais. Em todas as páginas: logo da banda no canto superior esquerdo, número de página no rodapé. A página do plot é em A4 horizontal; as outras em A4 vertical.

### 6.1 Página 1: Requisitos gerais
- **Palco:** boca de cena e fundo, em metros (do modelo do palco).
- **Estrados:** lista gerada a partir dos estrados colocados no plot (nome, área, altura). Estrados iguais com o mesmo nome agrupam ("Metais: 2 estrados 2 x 2 m, 0,5 m de altura").
- **Corrente:** por secção (ver secção 11), o número de pontos de energia e a descrição ("1 ponto de energia Amp", "1 ponto de energia (tablet)"), a partir dos campos de cada objeto.
- **Outros:** estantes (e outros pedidos simples) por músico ou objeto, a partir dos campos de cada objeto.

### 6.2 Página 2: Lista de vias
Colunas: Via, Instrumento, MIC/D.I., Tripé/Obs. Gerada pela junção das tabelas de vias de cada objeto, por grupos (Drums, Percussão, Baixo, Guitarra, Metais, Teclas, Vozes...) com linha de cabeçalho de grupo, como no rider do Brasil Show. Numeração automática e sequencial, com ordem livre (ver secção 11). Linhas soltas (Talkback, Reserva) também são possíveis.

### 6.3 Página 3: Monição
Colunas: AUX, Músico, MIC/D.I. (tipo de monição: In Ear, Auscultador, Wedge...), Obs. Uma linha por músico em palco, gerada; numeração automática, ordem editável. Seguida da nota gerada sobre IEM e mixers próprias (ver secção 11), das notas em texto livre e do bloco de contacto.

### 6.4 Página 4: Stage Plot
Estilo escolhido: **opção C** do canvas de propostas (https://claude.ai/artifact/R6QmRBZjzXwg4uQG28fFBL):
- Planta vista de cima, à escala, palco com contorno e cotas (boca de cena e fundo).
- Objetos desenhados como ícones vistos de cima (kit de bateria, teclado, amplificador, microfone de voz, etc.), estrados como retângulos tracejados com medidas.
- Cada músico como círculo com iniciais e nome/função ao lado.
- Etiqueta laranja junto a cada objeto com as suas vias ("1–14", "34"), sempre coerente com a página 2.
- Indicação clara da frente do palco / público e barra de escala.

### 6.5 Texto livre
Por banda: notas da monição, bloco de contacto e, opcionalmente, notas soltas noutras páginas. É texto escrito à mão, copiado dos riders atuais.

## 7. A app (o que se edita no ecrã)

### 7.1 Banda / rider
Um ficheiro = um rider de uma banda. Contém: nome da banda, logo (imagem embebida no ficheiro), dimensões do palco, músicos, objetos colocados, textos livres, ordem dos grupos de vias e dos AUX.

### 7.2 Editor do plot
- Pergunta as dimensões do palco ao criar um rider; podem ser alteradas depois.
- Grelha em metros; arrastar objetos com encaixe na grelha (passo fino, por exemplo 10 cm); rodar objetos; escrever posição e medidas em metros quando se quer exatidão.
- Catálogo de objetos para arrastar: estrado (medidas e altura livres), bateria, percussão, teclado, amplificador de guitarra, amplificador de baixo, pedaleira, microfone de voz, metais (trompete, trombone, sax), backing track/portátil, talkback, monitor de chão, objeto genérico.
- Cada objeto pode ser associado a um músico.
- Ao clicar num objeto abre um painel com: nome, músico, medidas, altura, tabela de vias editável (Instrumento, MIC/D.I., Tripé/Obs.; acrescentar, apagar e reordenar linhas), corrente (número de pontos e descrição), estantes, grupo de vias a que pertence.
- Cada músico tem tipo de monição e observações (por exemplo "XLR Line, mixer própria"), que alimentam a página 3.

### 7.3 Biblioteca
- Guarda músicos e objetos configurados (com a sua tabela de vias, corrente, etc.) para reutilizar entre bandas.
- Funciona **por cópia**: arrastar da biblioteca para um plot cria uma cópia independente. Alterações pontuais numa banda não afetam a biblioteca nem as outras bandas. Pode guardar-se um objeto de volta na biblioteca (substituindo ou com nome novo).
- Custo aceite: uma alteração permanente (por exemplo o kit do Virgílio mudou) tem de ser aplicada à mão em cada banda.

### 7.4 Ficheiros, impressão e PDF
- Abrir e guardar riders como ficheiros no disco (extensão própria, por exemplo `.rider`, conteúdo JSON legível).
- Imprimir ou gravar em PDF pela impressão do browser, com a paginação A4 descrita na secção 6.
- Pré-visualização das páginas do rider antes de imprimir.

## 8. Restrições

- Corre no browser, sem servidor, sem contas, funciona offline depois de aberta.
- **Browser alvo: Chrome** (decisão do Nuno). Outros browsers não são requisito. Gravar escreve diretamente no mesmo ficheiro `.rider` que foi aberto (como no Word), com "Guardar como" para um ficheiro novo.
- A app tem de ser aberta a partir de um endereço estável (seguro, como exigem as APIs de ficheiros do Chrome), para que a gravação direta e o armazenamento da biblioteca funcionem sempre da mesma forma. A forma exata de alojar fica ao construtor.
- Os ficheiros `.rider` têm de continuar a abrir em versões futuras da app (incluir número de versão do formato).
- O logo vai dentro do ficheiro, para que o rider seja autossuficiente.

## 9. Abordagens consideradas

1. **App web no browser, sem servidor (escolhida pelo Nuno).** Ficheiros no disco, PDF pela impressão do browser, sem custos nem manutenção. Limite: sem partilha automática, o que não é problema porque só ele edita.
2. **App instalada (Mac/Windows).** Mesma coisa com janela própria. Ganho pequeno, custo real em instaladores, atualizações e avisos de segurança.
3. **App online com contas.** Resolve partilha e sincronização, que ninguém pediu; obriga a servidor, login e custos. Se um dia for precisa, a 1 serve de base.

## 10. Decisões tomadas pelo Nuno

- O 3D sai desta versão.
- A app gera o rider completo, não só o stage plot; a estrutura segue os riders atuais.
- A lista de vias é gerada a partir dos objetos do plot; cada objeto tem a sua tabela editável.
- Biblioteca por cópia, com ajustes pontuais por banda.
- Estilo do plot: opção C (ícones vistos de cima + etiquetas de vias).
- Abordagem 1 (browser, sem servidor). Utilizador único.
- Browser: Chrome.

## 11. Decisões minhas (a confirmar na leitura)

- Corrente, estantes e monição também são geradas a partir dos objetos e músicos, pela mesma lógica da lista de vias (os riders atuais mostram que esses dados pertencem a objetos e músicos).
- Página do plot em A4 horizontal, restantes em vertical.
- A biblioteca fica num ficheiro próprio no disco (por exemplo `biblioteca.rider-lib`), escolhido uma vez e lembrado pelo Chrome, e é gravada automaticamente quando muda. Assim não depende dos dados do browser e sobrevive a limpezas ou à troca de computador.
- Aviso ao fechar com alterações por guardar.
- **Agrupamento na página 1:** cada objeto e cada músico tem um campo "secção" (por exemplo Metais, Cantores, Back Vocals), que por omissão é o grupo de vias. Corrente, estantes e estrados são listados por secção, somando os pedidos (como nos riders atuais: "Metais: 3 pontos de energia (tablet)"). Linhas com descrições diferentes dentro da mesma secção aparecem em linhas separadas debaixo da secção.
- **Ordem da lista de vias:** a ordem é global e livre. Ao acrescentar um objeto, as suas linhas entram no fim do seu grupo, mas qualquer linha pode depois ser arrastada para qualquer posição (os riders atuais já têm Keys 2 depois do Talkback). Os cabeçalhos de grupo são opcionais e ligam-se ou desligam-se por rider (o Brasil Show usa-os, a Whitney não). Se as linhas de um objeto ficarem separadas, a etiqueta no plot mostra todos os intervalos ("25–26, 32").
- **Nota da monição:** cada músico tem as opções "mixer própria" e "traz o seu IEM". A nota sobre quem traz o quê é gerada a partir delas ("A empresa de som deverá fornecer os sistemas IEM, exceto para Bateria e Keys 2, dado terem mixer própria"), seguida das notas em texto livre. Assim a contradição encontrada na Whitney deixa de ser possível.

## 12. Deixado ao construtor

- Escolha de framework e bibliotecas, estrutura do código.
- Desenho exato dos ícones, cores e tipografia, dentro do estilo da opção C.
- Passo da grelha, atalhos de teclado, desfazer/refazer.
- Como lidar com células "fundidas" das tabelas atuais (por exemplo "Mixer própria" a cobrir duas linhas); repetir a observação em cada linha é aceitável.
- Pormenores do formato de ficheiro, desde que versionado e legível.
