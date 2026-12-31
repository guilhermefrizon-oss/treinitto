# Treinitto

O "Duolingo da academia": trilhas curtas de treino, sequência de dias, XP e liga semanal, com o Treinitto, o personal trainer italiano, como mascote.

App de página única em HTML, CSS e JavaScript puro (ES modules), pronto para PWA e com a camada de dados preparada para Firebase.

## Rodar localmente

Como o app usa ES modules, ele precisa de um servidor; abrir o `index.html` direto no navegador não funciona.

```bash
# qualquer um destes, na pasta do projeto
npx serve .
python3 -m http.server 8080
```

Ou use a extensão **Live Server** do VS Code.

Sem configurar nada, o app roda em **modo local**: os dados ficam no `localStorage` e a liga usa rivais de exemplo.

## Estrutura

```
index.html              casca do app
css/style.css           tokens (cores, fontes) + componentes
js/app.js               rotas, telas e regras (sequência, XP, progressão de carga)
js/content.js           trilhas, lições, exercícios e regras do jogo
js/data.js              camada de dados: Firebase ou localStorage
js/firebase.js          Auth anônimo + Firestore (carregado só se configurado)
js/firebase-config.js   sua config do Firebase
assets/                 mascote e ícone
manifest.json, sw.js    PWA (instalar na tela inicial, abrir offline)
firestore.rules         regras de segurança do Firestore
```

Rotas: `#/boas-vindas`, `#/objetivo`, `#/trilha`, `#/treino/<id-da-lição>/<nível>`, `#/concluido` e `#/liga`.

## No dia do treino

- **Resumo do treino:** lista com todos os exercícios, onde dá para trocar (⇄) ou pular (⏸) qualquer um.
- **Aquecimento:** o primeiro exercício com carga traz 2 séries leves (50% × 12 e 75% × 6), que não contam XP.
- **Descanso:** timer grande com ±15 s, bipes nos 3 últimos segundos e alerta (som + vibração) no fim. Ele conta pelo relógio, então não atrasa se o navegador pausar.
- **Última vez:** cada exercício mostra a carga e as repetições do treino anterior.
- **Trocar exercício:** alternativas parecidas para cada exercício (`alternatives` em js/content.js).
- **Vídeos:** cada exercício tem um vídeo de execução do YouTube (`videos` em js/content.js), com link de reserva caso o vídeo não carregue dentro do app.
- **Tela Treinos:** dias treinados na semana, próximo treino, histórico com séries e volume e a evolução das cargas.

## Instalar no celular

- **iPhone (Safari):** compartilhar → *Adicionar à Tela de Início*. Usa o ícone `assets/icons/apple-touch-icon.png` e as telas de abertura em `assets/splash/`. Ícone e telas de abertura são gerados do desenho do Treinitto com `python3 tools/arte.py`; a animação de abertura fica em `js/abertura.js`.
- **Android (Chrome):** menu → *Instalar app*. Usa os ícones do `manifest.json` (inclui versão *maskable*).
- O app instalado e o navegador guardam os dados **separados** no iPhone. Use sempre o mesmo.

## Backup

No Perfil: **Salvar** gera um `.json` com perfil, histórico e treino em andamento (no celular abre o compartilhar: Arquivos, Drive, WhatsApp…). **Restaurar** lê esse arquivo e substitui os dados do aparelho. Aparece um aviso quando faz mais de 14 dias sem backup.

## Primeira carga

Na primeira vez de um exercício com carga, o app pergunta *"Com quanto você faz?"* antes das séries. A resposta vira a carga do exercício (e recalcula o aquecimento). *Não sei* usa a sugestão.

## Gamificação (js/game.js)

- **Níveis:** 10 níveis pelo XP total, de *Bambino* a *Leggenda*. Um treino Normal dá ~110 XP.
- **Evolução do Treinitto:** 5 fases que mudam o mascote no app todo: faixa tricolor (nível 3), medalha (5), roupa dourada (7) e coroa (9).
- **Conquistas** (`js/conquistas.js`): séries com vários níveis (treinos, sequência, cargas, volume, músculos…), calculadas pelo histórico e gravadas em `profile.badges` quando ganhas. Arte própria: ver `assets/badges/LEIA.md`.
- **Dias de treino:** a pessoa escolhe os dias da semana. Folga não quebra a sequência; cada dia marcado perdido gasta 1 congelamento (ganha 1 por semana, máx. 2).
- **Animações:** série concluída (check, faísca e +5 XP), exercício concluído (Treinitto pulando, confete e som) e fim do treino (confete, nível novo e conquistas).

## Moedas e personalização

- **XP** vale para nível e liga. **Moedas 🪙** são separadas e servem só para a loja de visuais.
- Ganho de moedas: 1 por série, +10 por treino, +30 ao subir de nível, +20 por conquista. Quem já tinha XP recebe 50 de boas-vindas + XP/4.
- **Personalizar** (Perfil → 🎨): anilhas, rosto, olhos, bigode, cabeça e pescoço. Itens grátis, comprados com moedas ou liberados por nível (faixa no 3, medalha no 5, anilhas douradas no 7, coroa no 9). Ao evoluir de fase, o Treinitto já veste o item novo.
- Catálogo em `js/game.js` (`AVATAR_ITEMS`); desenho, cenas e animações em `js/treinitto.js`. Para criar um item, acrescente na lista e desenhe a camada correspondente.

## Divisão pelos dias de treino (js/content.js → SPLITS)

| Dias por semana | Divisão | Treinos da unidade |
|---|---|---|
| 2 | Corpo todo A/B | A, B, A, B |
| 3 | Corpo todo A/B/C | A, B, C |
| 4 | Superior / Inferior | Superior A, Inferior A, Superior B, Inferior B |
| 5–6 | ABCD | A (pernas), B (peito/tríceps), C (costas/bíceps), D (ombro/abdômen) |

Nas divisões de 2 a 4 dias cada músculo é treinado 2–3x por semana. A divisão vem dos dias escolhidos no cadastro (ou em Perfil → Ajustes). Se a pessoa mudar os dias, a divisão nova vale a partir da unidade atual; as unidades concluídas continuam como foram feitas (`profile.splits` guarda o histórico).

## Treino personalizado pelo objetivo (js/content.js → GOAL_RX e prescribe)

Cada exercício é **composto** (multiarticular), **isolado** ou **core**. O objetivo define faixa de repetições, descanso e séries:

| Objetivo | Compostos | Isolados | Extra |
|---|---|---|---|
| Hipertrofia | 8–12 · 2 min | 10–15 · 75 s | — |
| Força | 4–6 · 3 min · +1 série | 8–12 · 90 s · −1 série | — |
| Emagrecimento | 10–15 · 75 s | 12–15 · 45 s | cardio no fim (10/15/20 min) |
| Hábito | 10–12 · 90 s | 12–15 · 60 s | máx. 5 exercícios e 3 séries |

**Progressão:** a carga só sobe quando **todas** as séries chegam no topo da faixa (ex.: 12, 12, 12 em 3×8–12). As repetições começam onde você parou da última vez.

**Volume:** Leve ~12–15 séries, Normal ~16–19, Puxado até ~21 por sessão; cada músculo grande recebe ~9–12 séries por semana. Elevação pélvica entrou no treino de pernas (glúteo).

## Trilha e treinos (js/content.js)

Divisão **ABCD** (5–6 dias):

- **A · Pernas** (quadríceps, posterior, glúteos e panturrilha)
- **B · Peito e tríceps**
- **C · Costas e bíceps**
- **D · Ombro e abdômen**

**A trilha é infinita:** cada unidade é uma volta do ABCD mais um nó especial (**Baú bônus** de core; a cada 3 unidades, o **Desafio de corpo todo**). As unidades são geradas sob demanda por `unitAt(n)` em `js/content.js`, com nomes em rodízio (Base, Constância, Progressão, Força…; depois *Base II*…). A tela mostra só a unidade anterior, a atual e a próxima, e abre já rolada no treino da vez. **Todos os treinos ficam abertos:** o da vez aparece em destaque (COMEÇAR), mas a pessoa pode tocar em qualquer outro e fazer na ordem que quiser. Ao tocar num círculo, escolhe o nível do dia:

- **Leve:** 4–5 exercícios, mais máquinas
- **Normal:** 5–6 exercícios, o treino completo
- **Puxado:** 6–7 exercícios, até ~21 séries

Depois de escolher o nível, abre o **resumo do treino** com todos os exercícios: dá para pular qualquer um antes de começar. Durante o treino, o botão de lista (canto superior direito) reabre essa lista para pular, incluir de volta, fazer outro exercício antes (máquina ocupada) ou finalizar o treino antes da hora. A carga só sobe quando todas as séries do exercício foram feitas com todas as repetições.

A carga é guardada por exercício, então a progressão vale em qualquer nível e em qualquer dia em que o exercício aparecer.

## Ligar o Firebase

1. Crie um projeto no [Console do Firebase](https://console.firebase.google.com) e adicione um app **Web**.
2. Em **Authentication › Sign-in method**, ative o provedor **Anônimo**.
3. Crie o **Firestore Database** e publique as regras de `firestore.rules`.
4. Cole a config em `js/firebase-config.js`.

Pronto: perfil, histórico e liga passam a ser salvos no Firestore.

```
users/{uid}                        perfil: objetivo, XP, sequência, cargas, lições concluídas
users/{uid}/logs/{id}              cada treino finalizado
leagues/{leagueId}/members/{uid}   nome + XP da semana (ranking)
```

A versão do SDK do Firebase está fixada em `js/firebase.js` (10.12.2). Para atualizar, troque o número nas três URLs.

## Regras do jogo (js/content.js › rules)

- **XP:** 5 por série concluída, mais 20 de bônus por treino concluído. Quanto mais puxado o nível, mais séries e mais XP.
- **Sequência:** sobe 1 por dia com treino. Se você pular um dia, um **congelamento** salva a sequência.
- **Progressão dupla:** quem bate todas as repetições em todas as séries sobe a carga no próximo treino, usando o `increment` de cada exercício. Se faltar alguma repetição, a carga se mantém.
- **Liga:** os 5 primeiros sobem e os 2 últimos descem. O XP semanal zera toda segunda-feira.

## Vídeos de execução

Em `js/content.js`, preencha o campo `youtubeId` de cada exercício com o ID do vídeo, que é o trecho depois de `v=` no link. Com o ID preenchido, o vídeo toca dentro do app pelo player do YouTube (modo `youtube-nocookie`). Com o campo vazio, o app mostra um link de busca no YouTube.

## Próximos passos

- Telas **Treinos** e **Perfil** (hoje são provisórias)
- Login com Google para não perder o progresso ao trocar de aparelho (hoje o Auth é anônimo)
- Cloud Function para fechar a liga toda semana (promover e rebaixar) e para validar o XP no servidor
- Ícones PNG (192 e 512 px) no manifest, para instalar no iOS
- Revisão das trilhas e dos vídeos por um profissional de educação física

## Salvar na nuvem (Firebase)

O app já guarda tudo no aparelho. Para o perfil, o histórico e o treino em andamento acompanharem a pessoa em qualquer aparelho, ligue o Firebase (grátis no plano Spark):

1. Em [console.firebase.google.com](https://console.firebase.google.com) → **Adicionar projeto** (pode desligar o Google Analytics).
2. **Criação → Authentication → Vamos começar → E-mail/senha → Ativar**.
3. **Criação → Firestore Database → Criar banco de dados** (modo produção, região `southamerica-east1`).
4. Aba **Regras** do Firestore: cole o conteúdo de `firestore.rules` e **Publicar**.
5. **Authentication → Configurações → Domínios autorizados**: adicione `localhost` e `guilhermefrizon-oss.github.io` (e o IP/endereço que você usar nos testes).
6. **Configurações do projeto (engrenagem) → Seus apps → Web (`</>`)** → registre o app e copie o `firebaseConfig` para `js/firebase-config.js`.

Pronto: em **Perfil → Ajustes** (ou **Já tenho conta** na tela inicial) a pessoa cria a conta ou entra. Os dados vão primeiro para o aparelho e depois para a nuvem; ao entrar em outro aparelho, tudo chega junto. Em conflito, vale o perfil com mais XP (empate: o mais recente).

## Créditos

Os ícones de músculo da trilha (bíceps, perna, barra, ombros, costas, corpo todo) vêm de [game-icons.net](https://game-icons.net), licença [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Autores: Lorc, Delapouite e colaboradores. Arquivo: `js/muscle-icons.js`.

## Visual anterior (cidades)

Até o cache v89, o topo do Início mostrava a foto de uma cidade por semana, e os números eram menores. Essa versão completa está no commit `f0005e3`, e as fotos continuam em `assets/cidades/`. Para voltar, recupere os arquivos desse commit e suba a versão do cache em `sw.js`.

O Treinitto em forma de halter (até o cache v90) está no commit `01ca397`: `js/cenas.js`, o desenho em `js/game.js` e `assets/treinitto.svg`. Os itens da loja têm os mesmos ids nas duas versões, então o visual salvo de cada pessoa funciona em ambas.
