# Treinitto — instruções para o Claude

App pessoal de academia (PWA, "Duolingo da academia"). HTML/CSS/JS puro, rotas por hash, localStorage + Firebase (login por e-mail e Firestore). O Guilherme escreve em português do Brasil; responda direto, em português.

- **Quando o usuário pedir "conferir" / "revisar" / "ver se está tudo certo": siga `CONFERIR.md` inteiro** (inclui rodar `python3 tools/conferir.py` e olhar prints).
- O usuário quer ver e aprovar o visual de mudanças ambíguas antes de implementar, e prefere entregas em etapas com retorno visual.
- Perder dados de treino é o pior erro possível: qualquer mudança que mexa em sessão, histórico ou sincronização precisa ser testada (ver CONFERIR.md, seção "Salvamento").
- A cada mudança de arquivo, suba a versão do cache em `sw.js`.
- Commit com usuário `Guilherme Frizon <guilhermefrizon-oss@users.noreply.github.com>`; push com `git -c push.negotiate=true push`. Termine a mensagem de commit com as linhas `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` e `Claude-Session: https://claude.ai/code/session_011ztym3wSPv8WaLG3vyRUVU`.
- Fotos dos exercícios: free-exercise-db (domínio público), em `assets/ex/`.
- Imagens dos equipamentos: Gym Guide (github.com/thegymguide), com autorização do autor, em `assets/maq/`. Só ligar a um exercício quando for mesmo o equipamento usado (`js/comofazer.js`).

## Regras de interface (dicas "tirar o aspecto de IA")
1. Sem borda colorida só na lateral de cartões ou notas.
2. Apagar texto extra: se a tela se explica sozinha, não repita instrução.
3. Nunca abrir janela sobre janela (uma `.sheet` por vez).
4. Texto simples e direto, sem frases "espertas".
5. Criticar o layout e depois tirar mais coisa.
6. Etiqueta em pílula (`.tag--flag`, `.tag--new`) só para exceção (Novo, original, pulado, atrasado). Dado de rotina vira texto simples com ícone.
7. Sem salto de layout: imagens e vídeos com tamanho reservado (`width`/`height` ou `aspect-ratio`).
8. A linha inteira deve ser tocável, não só um link pequeno.
9. Estudar apps reais antes de inventar um padrão.
10. Carregando = um único esqueleto (`.skeleton`), não vários textos "Carregando…".
