# Demonstrar duas cotações do mesmo fornecedor

Use uma base de demonstração limpa e siga os passos de [execução com Docker Compose](../README.md#executar-com-docker-compose) até abrir a prévia de `tabela-v1.pdf`.

## Primeira cotação

1. Na **Prévia dos itens**, confira os quatro itens. Clique em **Revisar dados de compra**, confira os campos preenchidos abaixo e clique em **Salvar conferência**.

   | Campo | Valor |
   |---|---|
   | **Coluna de preço de compra** | **Preço** |
   | **Unidade de compra** | **Quilograma (KG)** |
   | **Embalagem de compra** | `Saco de 1 kg` |
   | **Data comercial** | `01/11/2026` |

2. Em **Prévia dos itens**, faça a sequência abaixo uma vez em cada item, na ordem **Hibisco**, **Alecrim**, **Camomila** e **Erva-doce**.
   - **Associar produto** → clique no botão dentro do item.
   - **Cadastrar produto** → clique no link do formulário de associação.
   - **Nome** → digite o nome do item da vez. **Unidade** → selecione **Quilograma (KG)**. **Preço de venda** → digite `40`. Deixe os campos opcionais em branco.
   - **Cadastrar produto** → clique no botão para voltar à cotação. **Confirmar associação** → clique para gravar o vínculo com o produto recém-cadastrado.
3. Em **Confirmação de preços**, clique em **Salvar preços válidos**. Espere o status **Concluída** e quatro preços confirmados.

## Segunda cotação

1. Abra **Enviar PDF** novamente, no mesmo endereço usado na primeira cotação. Em **Fornecedor**, selecione a mesma opção de **Fornecedor de demonstração**. Em **Arquivo PDF**, selecione `fixtures/pdfs/sinteticos/tabela-v2.pdf`. Clique em **Enviar PDF** e espere a **Prévia dos itens** com seis linhas.
2. Em **Confirmação de preços**, confira a configuração sugerida **Preço · KG · Saco de 1 kg · 08/11/2026** e clique em **Salvar preços válidos**. Hibisco, Alecrim e Camomila ficam confirmados no histórico.
3. Na **Prévia dos itens**, associe **Melissa** com a mesma sequência de cadastro e associação da primeira cotação, usando **Nome** → `Melissa`. Deixe **Boldo** e **Mistura sem identificação** pendentes.
4. Em **Confirmação de preços**, clique em **Salvar preços válidos**. A tentativa fica **Concluída com pendências**. Confira os resultados na **Prévia dos itens**.

   | Item | Resultado da segunda cotação |
   |---|---|
   | Hibisco | **Aumentou** de R$ 33,00 para R$ 35,00, **+6,06%** |
   | Alecrim | **Diminuiu** de R$ 15,00 para R$ 14,00, **-6,67%** |
   | Camomila | **Sem alteração**, R$ 38,00 e **0,00%** |
   | Melissa | **Novo**, R$ 20,00 |
   | Boldo | **Pendente** por preço zero |
   | Mistura sem identificação | **Pendente** por dados de apresentação e associação |
   | Erva-doce | Ausente na segunda cotação, com R$ 22,00 preservados no histórico |

5. Na página inicial, abra **Histórico de preços**. Em **Código do fornecedor**, digite o código anotado e clique em **Filtrar histórico**. A tabela **Preços registrados** mostra oito registros. Abra **Tentativa #…** em uma linha do Hibisco para voltar à cotação de origem.

   ![Histórico de preços com os oito registros das duas cotações](imagens/historico.png)

## PDFs aceitos

A extração lê PDFs com texto selecionável nos layouts **KG/Fardo**, **Atacado/Varejo**, **tabela** e **fichas**. Documentos digitalizados exigiriam OCR, que ainda não está disponível. Em uma falha de extração, o detalhe informa o motivo e **Tentar novamente** agenda uma nova leitura do PDF original armazenado. Consulte [formatos, pendências e reprocessamento](importacoes.md) e os [arquivos de referência](../fixtures/pdfs/README.md).
