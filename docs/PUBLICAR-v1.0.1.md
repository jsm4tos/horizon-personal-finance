# Publicar a atualização 1.0.1

1. Atualize os arquivos do código no GitHub com o conteúdo da pasta `horizon` do ZIP de código-fonte 1.0.1. Inclua `ui/expense-deletion.js`, `ui/app.html`, `ui/app.js`, `package.json`, `package-lock.json` e os testes/documentação atualizados. Mantenha os arquivos na raiz, sem criar uma pasta `horizon` adicional.
2. Para corrigir a automação, edite `.github/workflows/release.yml` pelo lápis do GitHub e copie o arquivo atualizado. O navegador pode recusar o upload da pasta oculta. Os demais arquivos com ponto da versão anterior continuam válidos.
3. Confirme que `package.json` mostra `1.0.1`. Não use a tag nova antes de enviar esse código.
4. Espere a verificação automática ficar verde.
5. Crie uma Release com a tag `v1.0.1` na branch `main` e o título **Horizon Personal Finance - 1.0.1**.
6. Cole o texto de `docs/RELEASE-v1.0.1.md` e anexe `Horizon-v1.0.1-windows-x64.zip` e `SHA256SUMS-v1.0.1.txt` no campo **Attach binaries**, abaixo da descrição.

Os downloads locais estão prontos; não é necessário gerar outro build para a publicação manual. Quem usa o app deve fazer backup, fechar a janela e abrir a nova distribuição extraída. O cofre da edição pública fica fora da pasta do executável, mantendo senha e registros.

A automação atualizada preserva uma Release já existente, evitando o erro de versão duplicada visto em 1.0.0.
