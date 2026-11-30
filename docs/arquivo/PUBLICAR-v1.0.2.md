# Publicar a versão 1.0.2

Atualize o código do repositório antes de criar a tag. Esta versão inclui arquivos novos essenciais: `src/state-validation.cjs`, `ui/field-validation.js`, `tests/security.cjs` e `tests/field-validation.cjs`, além das alterações nos arquivos existentes.

1. Envie o conteúdo do ZIP de código-fonte 1.0.2 para a raiz do repositório, sem adicionar uma pasta `horizon` intermediária.
2. Atualize os workflows de `.github/workflows` pelo editor do GitHub se o navegador bloquear pastas com ponto. As versões novas permitem inspecionar o histórico completo.
3. Confirme `1.0.2` em `package.json` e aguarde os testes automáticos.
4. Crie uma Release com a tag `v1.0.2` e o título **Horizon Personal Finance - 1.0.2**.
5. Use o texto de `docs/RELEASE-v1.0.2.md` e anexe o ZIP Windows e `SHA256SUMS-v1.0.2.txt` no campo de binários, abaixo da descrição.

A pasta da distribuição e o cofre são separados. Faça seu backup habitual antes de trocar de versão, feche o app e extraia todo o novo ZIP. Os backups anteriores não são apagados nem recriptografados. A primeira gravação da atualização gera uma cópia criptografada adicional.
