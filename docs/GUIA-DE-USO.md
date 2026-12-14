# Guia de uso

## Primeiro acesso

Datas inexistentes, números inválidos e quantidades incompatíveis com os cálculos mostram um aviso vermelho. Corrija o campo antes de salvar. Digitar somente números continua formatando a data, como `112026` para `11/2026`. Saldos negativos ou zerados continuam sendo exibidos normalmente.

Extraia o download inteiro e abra Horizon.exe. Escolha uma senha de pelo menos 12 caracteres, confirme-a e marque o aviso de responsabilidade. A importação é opcional: sem selecionar arquivo, o cofre começa vazio.

Não há conta online nem recuperação de senha. Para mudar de computador, exporte um backup criptografado e restaure com a senha correspondente.

## Configurações

Cadastre os bancos e marque o padrão desejado. Esse padrão preenche os novos lançamentos; registros antigos podem ser editados individualmente. Arquivar um banco preserva os vínculos.

Categorias têm ordenação A–Z/Z–A. Arraste pelos pontinhos para definir sua própria ordem. O lápis permite editar o nome.

Use os botões de backup e senha para proteger cópias do cofre. Uma troca de senha não altera a senha dos backups já criados.

## Entradas fixas e planejamento

Cadastre a fonte de renda e os dias de recebimento. No Planejamento, navegue por mês e confira os ciclos. Entradas esporádicas podem ser adicionadas diretamente a um ciclo.

Marque o checkbox quando receber ou pagar. Os totais distinguem previsão de valores confirmados. A categoria aparece pequena ao lado do nome, e o banco fica abaixo.

A distribuição por banco, no fim do ciclo, soma despesas e aportes e mostra quanto ainda está em aberto. Ela ajuda a planejar a separação do dinheiro, mas não consulta o saldo das contas.

## Recorrências

Na Biblioteca de despesas, a lixeira exclui somente o cadastro padrão. Os lançamentos dos meses ficam preservados como despesas individuais; a programação deixa de gerar novas ocorrências. Para recorrências com fim definido, o período já programado é mantido. Sem fim definido, ficam os meses com lançamentos/ciclos registrados e a janela do planejamento selecionado (dois meses anteriores e dois seguintes). Projeções posteriores deixam de ser geradas.

No Planejamento, a exclusão é independente da biblioteca: uma despesa avulsa pede uma confirmação. Se for recorrente, escolha o alcance na própria janela e confirme. Na limpeza de várias despesas, cada recorrência recebe sua escolha; cancelar antes da última decisão preserva a seleção inteira.

Uma despesa mensal pode ter início e fim definidos. As próximas ocorrências aparecem no planejamento dentro da vigência.

Ao excluir uma recorrência, revise se a ação vale para este mês, um período ou a série inteira. A limpeza em lote pede uma decisão para cada recorrência envolvida e preserva um backup criptografado antes da gravação.

## Cartões

Cadastre o limite, a aparência e, se conhecidos, o fechamento e o vencimento. Ao lançar uma compra, confira sua competência, data de pagamento e opção de parcelamento.

Uma compra de R$ 600 em três parcelas compromete R$ 600 do limite até que as parcelas sejam pagas. Confirmar uma fatura libera o crédito das compras dessa fatura. Reabrir a fatura volta a comprometer esse crédito.

O orçamento mensal do cartão, quando cadastrado, é separado do detalhe das compras. Ele pode definir a previsão no planejamento, enquanto o limite disponível é calculado pelas compras não pagas.

## Metas

Cada meta possui objetivo, período, entradas e saídas próprios. No Dashboard, a data de posição determina o saldo das movimentações realizadas até aquele dia.

Entradas e Saídas apresentam o cronograma completo agrupado por mês. Confira os cards de previsto/planejado, em aberto, confirmado e saldo. Entradas confirmadas são verdes; saídas confirmadas, vermelhas. O saldo é verde quando positivo, vermelho quando negativo e grafite quando zerado.

O valor realizado de um aporte pode diferir do planejado. Por isso, o total previsto atualizado soma os confirmados reais e os aportes em aberto, e o plano original continua indicado. Um aporte pendente e uma despesa pendente de meta são movimentos diferentes e não precisam ter o mesmo total.

As saídas das metas não entram novamente nas despesas gerais: usam os valores reservados naquele objetivo.

## Encerrar e atualizar

Fechar a janela encerra o aplicativo. Para atualizar uma versão portátil, faça backup, feche o Horizon e extraia a nova distribuição em outra pasta. O cofre fica no perfil do Windows, fora da pasta do executável.

Nunca publique a pasta de dados ou envie o cofre junto com o app para outra pessoa. Compartilhe apenas o ZIP da distribuição.

## Recursos da versão 1.1.1

- No Dashboard de Metas, o saldo após todas as saídas soma ao saldo disponível os aportes a receber e desconta as saídas a pagar da meta inteira. O intervalo escolhido nos gráficos controla a análise mensal. O extrato continua mostrando as movimentações confirmadas.
- Use os botões de 1, 3, 6 ou 12 meses, ou selecione o início e o fim no calendário.
- Arraste pelos pontinhos para organizar saídas dentro do ciclo, despesas cadastradas e cartões. Também é possível focar os pontinhos e usar as setas do teclado.
- Edite um cartão pelo lápis para selecionar um gradiente. Abra Escolher cor do cartão para ver a lista em ordem alfabética. O botão Adicionar predefinição fica abaixo da lista e abre uma janela só para o nome e as duas cores. Use o lápis para editar e o X para excluir.
- Em Configurações, escolha uma sugestão de banco para preencher o cadastro. As sugestões são recolhidas a partir de três bancos ativos.
- Em Adicionar despesa, a lixeira exclui o cadastro padrão e preserva seus lançamentos nos meses.

## Ajustes de interface e usabilidade

- O Dashboard começa com 12 meses no primeiro uso e passa a lembrar o último período escolhido. Em Metas, a data de referência fica junto de Editar meta e indica até quando entram as movimentações confirmadas.
- Todos os textos abaixo dos indicadores usam grafite. Os valores a receber, a pagar e o planejamento original ficam em linhas separadas.
- Saldos em fundo branco aparecem em verde quando positivos e em vermelho quando negativos. O card Saldo disponível tem fundo azul, com valor branco quando positivo e vermelho claro quando negativo.
- Os gradientes adicionais e personalizados atualizam a prévia ao serem selecionados. Em Bancos, Padrão e Arquivar aparecem como botões juntos, com o lápis à direita.

- O seletor de cores tem lista rolável e botão fixo para abrir o editor de predefinições. O Dashboard mantém cada coluna dentro do seu espaço em diferentes larguras.

- Dashboard e Metas lembram períodos separadamente. Os atalhos de meses acompanham a data de referência do painel, enquanto a seleção manual guarda os meses escolhidos. O editor de cores tem mais espaço entre campos e ações.
