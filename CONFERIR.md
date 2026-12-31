# Como conferir o Treinitto

Sempre que o Guilherme pedir para **"conferir"**, **"revisar"** ou **"ver se está tudo certo"**, siga este roteiro inteiro. Não basta olhar o código: abra o app, use e olhe os prints.
Responda em português, direto, dizendo o que passou, o que falhou e o que não deu para testar.

## 1. Rodar a conferência automática
```
python3 tools/conferir.py
```
Precisa de `pip install playwright` e `playwright install chromium`. O script confere, em 390 px, 360 px e no modo escuro:
- as telas abrem sem erro de JavaScript;
- nada passa da borda da tela (corte horizontal) e nenhum botão ficou menor que 34 px;
- o ✓ rápido não dispara cronômetro e as barras de progresso mostram o feito;
- o treino em andamento fica salvo e **não some** (popup para salvar; parado há mais de 3 dias, vai sozinho para o histórico);
- salvar o treino grava no histórico com a data certa, abre "Concluído" e a trilha mostra o nó feito com estrelas;
- o popup "Fechar a semana" abre no domingo, respeita a resposta, marca os restantes como pulado e abre a semana seguinte.

Se alguma linha disser FALHA, corrija antes de seguir. Não rode `pkill -f` (mata o terminal).

## 2. Olhar os prints
O script não vê tudo. Tire prints (Playwright, `full_page=True`, 390 px) e **olhe**:
- [ ] Textos cortados, sobrepostos ou quebrando de forma feia (nomes de exercício, botões, etiquetas).
- [ ] Espaçamento irregular, cartão dentro de cartão, texto menor que 12 px.
- [ ] Contraste no claro **e** no escuro.
- [ ] Barra de baixo (Trilha, Treinos, Liga, Perfil) não cobre conteúdo; botão fixo não esconde o último item.
- [ ] Vídeo/foto do exercício não ficou espremido nem cortado.

## 3. Funcionalidades que precisam estar certas
**Treino**
- [ ] ✓ na lista marca o exercício como feito sem iniciar cronômetro; desfazer funciona.
- [ ] "Já fiz o treino todo" e "Finalizar treino" levam ao "Concluído" e a trilha ganha o check e as estrelas (0,5 a 3).
- [ ] O descanso só começa ao tocar em "Descansar".
- [ ] Arrastar → pula, ← troca; "Não tem na minha academia" troca e lembra nas próximas vezes.
- [ ] Barrinhas de progresso: verde = feito (inclui ✓), meio verde = algumas séries, anel amarelo = atual, tracejado = pulado; tocar vai ao exercício.
- [ ] Arrastar para a direita volta (exercício → lista → trilha; na lista, a partir da borda). Janelas e descanso saem animados.
- [ ] Recordes e evolução só aparecem a partir do 2º treino do exercício.
- [ ] Trocar no meio do exercício: séries feitas ficam no antigo, o novo entra com as que faltam. Busca e "Criar exercício" funcionam.
- [ ] Exercício adicionado pode ser removido; do plano pode ser pulado.
- [ ] Treinos → Histórico → "Corrigir" muda carga/repetições, e a carga do próximo treino acompanha.
- [ ] Ao terminar um exercício aparece só o aviso no topo; descanso automático é opcional (Ajustes).
- [ ] Carga: sobe após sessão completa, cai após 2 treinos abaixo do mínimo, semana leve a cada 6 semanas.
- [ ] Ao voltar do exercício, volta para a lista (não para a trilha). O app sempre abre na trilha.

**Salvamento (o mais importante)**
- [ ] Fechar e abrir o app no meio do treino: continua de onde parou.
- [ ] Treino esquecido de ontem não some; o popup aparece; ao salvar usa a data original. Parado há mais de 3 dias, é salvo sozinho.
- [ ] Aba Treinos: os quadrados Recordes, Histórico e Evolução abrem cada um a sua página; apagar treino funciona.
- [ ] Sem login: dados só no aparelho (avisar). Com login: sincroniza com a nuvem e tenta de novo ao voltar a ter sinal. O Firebase real **não** dá para testar no ambiente do Claude; avise o Guilherme para conferir no celular.
- [ ] Backup exportar/importar funciona.

**Tela inicial**
- [ ] Lista da semana (padrão): treino da vez em cartão com foto; feitos com estrelas; Perfil → Tela inicial troca para a trilha.

**Trilha**
- [ ] Nó feito = círculo verde cheio com estrelas; pendente = branco com borda verde; atual destacado; pulado = cinza tracejado com "· pulado".
- [ ] "Fechar semana" (link no cartão e popup de domingo) precisa de 1+ treino feito; o pulado ainda pode ser feito depois.

**Geral**
- [ ] Modo escuro (automático/claro/escuro) e letras maiores em Ajustes.
- [ ] Tela "Como usar" abre na primeira vez e em Ajustes.
- [ ] Fontes carregam offline (ficam em `assets/fonts`).

## 4. Antes de entregar
1. `node --check` nos arquivos `.js` (copie para `/tmp/x.mjs`).
2. Subir o número da versão em `sw.js` (`treinitto-vNN`) a cada mudança de arquivo, senão o iPhone continua com a versão antiga.
3. Commit e push (ver `CLAUDE.md`).
4. Avisar o Guilherme: fechar o app por completo e abrir de novo uma ou duas vezes; no Mac, `git pull`.
5. Dizer o que **não** foi testado (iPhone real, Firebase real, YouTube).
