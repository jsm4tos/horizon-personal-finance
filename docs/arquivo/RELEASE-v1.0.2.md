# Horizon Personal Finance - 1.0.2

Atualização de segurança e validação, mantendo o formato criptográfico e o cofre da edição pública.

- Validação de tipos, datas reais, valores monetários, dias, IDs e parcelas antes da importação e da gravação.
- Escape de campos dinâmicos de salários, cartões e títulos de formulários, reduzindo a superfície de injeção por backups adulterados.
- Datas inválidas e valores incompatíveis com os cálculos recebem avisos vermelhos junto aos campos.
- Proteção para zero parcelas, divisão de salário sem dias e percentual de meta com objetivo zerado.
- Backup criptografado do estado anterior à primeira gravação pela nova validação.
- Limite de 64 MB no arquivo de restauração, antes da abertura/cópia.
- Verificação adicional de padrões de credenciais e do histórico Git local.

Faça backup em Configurações, feche o Horizon e extraia o ZIP inteiro da nova versão. Abra **Horizon.exe**. A senha e o diretório do cofre da edição pública permanecem iguais. Backups antigos válidos continuam compatíveis; dados inválidos são recusados com mensagem, sem sobrescrever o cofre atual.

**Limite conhecido:** a interface ainda usa handlers de eventos inline. A migração completa desses eventos para listeners e o endurecimento correspondente da CSP permanecem como melhoria adicional; esta atualização corrige a entrada e os pontos de interpolação identificados, sem prometer segurança absoluta.

Windows x64. Aplicativo sem assinatura digital. Somente dados fictícios são usados nos testes e imagens.
