# Monitoramento de Preços, Estoque e Compras

Lê os orçamentos em PDF dos fornecedores e compara os preços com o histórico, sem digitar item por item.

[![CI](https://github.com/marcellmoura/monitoramento-precos-estoque/actions/workflows/ci.yml/badge.svg)](https://github.com/marcellmoura/monitoramento-precos-estoque/actions/workflows/ci.yml)

![Tela de uma cotação: três itens lidos do PDF aparecem com o preço anterior, o preço novo e a variação em porcentagem](docs/imagens/cotacao.png)

Projeto individual da disciplina de DevOps, no curso de Sistemas para Internet. As telas usam dados fictícios.

## O que ele faz

1. Você envia o PDF do fornecedor. A leitura acontece em segundo plano.
2. O sistema mostra os itens encontrados e aponta o que precisa de correção.
3. Você liga cada item a um produto do catálogo. Nas próximas cotações, os vínculos seguros são reaproveitados.
4. Ao confirmar, cada preço aparece como novo, aumentou, diminuiu ou sem alteração.
5. O histórico guarda todos os preços e a cotação de onde cada um veio.

Também tem cadastro de produtos e fornecedores, ajuste manual de estoque e quatro perfis de acesso: Administrador, Compras, Estoque e Consulta.

**Limite atual:** o PDF precisa ter texto selecionável, em um dos [formatos aceitos](docs/importacoes.md). Documento digitalizado ainda não é lido.

## Tecnologias

| Parte | O que usa |
|---|---|
| Interface | React, TypeScript e Vite |
| API | Java, Spring Boot, Spring Security e Apache PDFBox |
| Banco | PostgreSQL, com migrações em Flyway |
| Testes | JUnit, Testcontainers, Vitest e Playwright |
| Entrega | Docker Compose, GitHub Actions e SonarQube Cloud |

## Executar com Docker Compose

Use Docker com o plugin Compose e execute os comandos na raiz do projeto.

1. Se ainda não existir, crie `.env` a partir de `.env.example` com `cp .env.example .env` no macOS/Linux ou `Copy-Item .env.example .env` no PowerShell. Preencha `MONITORAMENTO_DB_PASSWORD` com uma senha local exclusiva. Se uma porta estiver ocupada, ajuste `APP_PORT` (padrão `5173`) ou `DB_PORT` (padrão `5432`). O Compose lê esse arquivo automaticamente. Se o seu `.env` já usa `DB_PASSWORD`, renomeie a chave para `MONITORAMENTO_DB_PASSWORD` e mantenha o valor para continuar usando o mesmo banco.
2. Em uma base nova, inicie o PostgreSQL e crie o primeiro administrador em um terminal interativo.

   ```sh
   docker compose up -d --wait postgres
   docker compose build backend
   docker compose run --rm backend --inicializar-admin
   ```

   Informe o nome, o e-mail e uma senha temporária de pelo menos 12 caracteres. Digite a senha novamente na confirmação. A inicialização fica disponível apenas para bases sem usuários. Se já houver um administrador na base, avance para o próximo passo.

3. Suba a aplicação completa.

   ```sh
   docker compose up -d --build --wait
   docker compose ps
   ```

4. Abra [http://127.0.0.1:5173](http://127.0.0.1:5173) ou use a porta definida em `APP_PORT`. Para consultar o endereço pelo terminal, rode `docker compose port frontend 80`. Na tela **Entrar**, informe **E-mail** e **Senha** da conta criada. No primeiro acesso, preencha **Senha atual**, **Nova senha** e **Confirme a nova senha**. Clique em **Salvar nova senha** e entre novamente com a senha definitiva.
5. Na página inicial, abra **Consultar fornecedores** e clique em **Cadastrar fornecedor**. Em **Nome**, digite `Fornecedor de demonstração`. Deixe os campos opcionais em branco e clique em **Cadastrar fornecedor**. Anote o **Código** exibido. Abra [Enviar PDF](http://127.0.0.1:5173/importacoes/nova), usando a mesma porta escolhida no passo 4. Em **Fornecedor**, selecione a opção com o código anotado e o nome **Fornecedor de demonstração**. Em **Arquivo PDF**, selecione `fixtures/pdfs/sinteticos/tabela-v1.pdf`. Clique em **Enviar PDF**. A **Prévia dos itens** deve mostrar quatro linhas e o status **Aguardando conferência**.

O navegador usa a mesma origem para a interface e a API. O Compose publica a interface e a porta do PostgreSQL somente em `127.0.0.1`. O backend é acessível pela rede interna dos containers. A configuração padrão é HTTP local.

O [arquivo .env.example](.env.example) lista os parâmetros disponíveis. Consulte as opções de [conexão ao banco](docs/persistencia.md#execução-local) e os [limites de upload e da fila](docs/importacoes.md#configuração-local). Use `SESSION_COOKIE_SECURE=true` ao servir a aplicação por HTTPS.

Para ver a comparação de preços da imagem acima, siga o [roteiro com duas cotações](docs/demonstracao.md).

## Como o trabalho foi organizado

Cada tarefa teve uma issue, uma branch e um pull request. A CI executa os testes e a análise de qualidade nos pull requests para a `main` e após o merge. Os resultados da análise são públicos: [backend](https://sonarcloud.io/dashboard?id=marcellmoura_monitoramento-precos-estoque_backend) e [frontend](https://sonarcloud.io/dashboard?id=marcellmoura_monitoramento-precos-estoque_frontend). O andamento está no [quadro do projeto](https://github.com/users/marcellmoura/projects/2).

## Documentação

- **Usar:** [roteiro de demonstração](docs/demonstracao.md), [importação de PDFs](docs/importacoes.md), [produtos](docs/produtos.md), [fornecedores](docs/fornecedores.md), [usuários e perfis](docs/administracao-usuarios.md)
- **Desenvolver:** [operação, desenvolvimento e testes](docs/operacao.md), [ambiente e versões](docs/ambiente.md), [banco](docs/persistencia.md), [login e sessões](docs/acesso.md), [CI](docs/ci.md), [PDFs de teste](fixtures/pdfs/README.md)
- **Entender as escolhas:** [decisões](docs/decisoes.md), [planejamento](docs/planejamento.md), [backlog](docs/backlog.md), [roadmap](docs/roadmap.md), [validação da entrega](docs/validacao-entrega.md), [preparação da apresentação](docs/apresentacao.md)

## Autor

Marcell Moura · [site](https://marcellmoura.github.io) · [LinkedIn](https://www.linkedin.com/in/marcell-moura-397ba8271/)
