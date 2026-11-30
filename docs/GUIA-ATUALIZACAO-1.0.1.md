# Como publicar a nova versão 1.0.1

O GitHub ainda está na versão 1.0.0. A edição final 1.0.1 reúne as melhorias de despesas e segurança. Os arquivos locais anteriores foram identificados como 1.0.1-mid e não devem ser usados nesta publicação.

## 1. Atualizar o código

1. Extraia `Horizon-v1.0.1-codigo-fonte.zip` da pasta Downloads desta entrega.
2. Abra a pasta `horizon` que está dentro dela.
3. No GitHub, abra o repositório, selecione **Add file > Upload files** e arraste o conteúdo de dentro de `horizon`, sem a pasta externa.
4. O GitHub atualizará os arquivos com o mesmo caminho e adicionará os novos. Inclua `src`, `ui`, `scripts`, `tests` e `docs`, além dos arquivos da raiz, como `package.json` e `package-lock.json`.
5. Use a mensagem **Atualiza Horizon para 1.0.1: segurança e melhorias** e confirme em **Commit changes**.

Os arquivos com ponto que já estão no repositório podem ser recusados pelo navegador. Não renomeie essas pastas. Os arquivos `.npmrc`, `.gitignore`, `.gitattributes` e de formatação continuam válidos.

## 2. Atualizar as automações

Abra `.github/workflows/release.yml`, clique no lápis e substitua o conteúdo pelo arquivo atualizado da entrega. Salve com **Commit changes**. Faça o mesmo para `.github/workflows/checks.yml`.

A automação nova reconhece Releases já publicadas e preserva seus anexos. O histórico completo também fica disponível para a inspeção de possíveis segredos.

## 3. Conferir os testes

Confira se `package.json` mostra **1.0.1**. Abra **Actions** e espere **Verificações** terminar com o sinal verde. Se aparecer uma falha, consulte o passo com erro antes de publicar.

## 4. Publicar o download

1. Abra **Releases > Create a new release**.
2. Crie a tag **v1.0.1** apontando para **main**.
3. Título: **Horizon Personal Finance - 1.0.1**.
4. Cole o texto de `docs/RELEASE-v1.0.1.md`.
5. No campo **Attach binaries**, abaixo da descrição, anexe `Horizon-v1.0.1-windows-x64.zip` e `SHA256SUMS-v1.0.1.txt`.
6. Espere os uploads terminarem e clique em **Publish release**.

Envie o link dessa Release ao seu amigo. Ele baixa o ZIP Windows, extrai tudo e abre Horizon.exe. Quem já usa a edição pública mantém o cofre e a senha; faça backup antes de trocar de versão.

Nada precisa ser apagado da Release 1.0.0. A edição 1.0.1-mid é apenas um arquivo intermediário local, não uma nova versão a publicar.
