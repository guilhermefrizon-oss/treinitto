# Treinitto — instruções para o Claude

App pessoal de academia (PWA, "Duolingo da academia"). HTML/CSS/JS puro, rotas por hash, localStorage + Firebase (login por e-mail e Firestore). O Guilherme escreve em português do Brasil; responda direto, em português.

- **Quando o usuário pedir "conferir" / "revisar" / "ver se está tudo certo": siga `CONFERIR.md` inteiro** (inclui rodar `python3 tools/conferir.py` e olhar prints).
- O usuário quer ver e aprovar o visual de mudanças ambíguas antes de implementar, e prefere entregas em etapas com retorno visual.
- Perder dados de treino é o pior erro possível: qualquer mudança que mexa em sessão, histórico ou sincronização precisa ser testada (ver CONFERIR.md, seção "Salvamento").
- A cada mudança de arquivo, suba a versão do cache em `sw.js`.
- Commit com usuário `Guilherme Frizon <guilhermefrizon-oss@users.noreply.github.com>`; push com `git -c push.negotiate=true push`. Termine a mensagem de commit com as linhas `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` e `Claude-Session: https://claude.ai/code/session_011ztym3wSPv8WaLG3vyRUVU`.
- Fotos dos exercícios: free-exercise-db (domínio público), em `assets/ex/`.
