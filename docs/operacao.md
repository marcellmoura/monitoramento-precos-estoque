# Operar, desenvolver e testar

## Operar o ambiente local

### Reutilizar uma base com PDFs

Ao migrar da execução direta para o Compose, preserve o banco e copie os PDFs para o novo volume antes de iniciar o backend containerizado. Pare o backend executado no host. No macOS, Linux ou WSL, a partir da raiz do projeto, execute o comando abaixo com a imagem do backend já construída. Ajuste `backend/storage/importacoes` se o backend no host usava outro caminho.

```sh
tar -C backend/storage/importacoes -cf - . |
  docker compose run --rm --no-deps -T --entrypoint tar backend --keep-old-files -xf - -C /app/storage/importacoes
```

O comando preserva os arquivos de origem e recusa sobrescrever arquivos existentes no volume.

### Logs e encerramento

```sh
docker compose logs --tail=100 backend
docker compose logs -f frontend backend postgres
docker compose down
```

Use **Ctrl+C** para sair do acompanhamento de logs. O comando `docker compose down` encerra o ambiente, preservando o banco no volume `postgres_data` e os PDFs no volume `pdfs_data`. Suba novamente com `docker compose up -d --wait`. A opção `down --volumes` apaga os dados desses volumes. O caminho `IMPORTACAO_PASTA` em `.env` é usado apenas na execução do backend diretamente no host.

## Executar para desenvolvimento

Use Temurin Java 25.0.5+8, Node 26.13.1 e Docker Compose. No macOS ou Linux, com o Docker em execução e o [`.env` configurado](persistencia.md#execução-local), execute na raiz do projeto:

```sh
./dev
```

O comando inicia o PostgreSQL, o backend com o Maven Wrapper e o frontend com recarga automática. Abra [http://127.0.0.1:5173](http://127.0.0.1:5173). **Ctrl+C** encerra o backend e o frontend. O PostgreSQL continua disponível no volume local.

O comando usa a porta 8081 para o backend. Se precisar trocar alguma porta, defina `DEV_BACKEND_PORT` ou `DEV_FRONTEND_PORT` ao rodar `./dev`.

### Executar em terminais separados

Para executar somente o banco pelo Compose, rode `docker compose up -d --wait postgres`.

Prepare o banco e exporte as variáveis conforme [persistência](persistencia.md). Crie o primeiro administrador conforme [acesso](acesso.md). Para iniciar o backend, em `backend/`:

```sh
./mvnw spring-boot:run
```

Em outro terminal, em `frontend/`:

```sh
npm ci
npm run dev
```

Abra `http://127.0.0.1:5173`. O backend inicia em `127.0.0.1:8080` e o login protege o acesso. Consulte [ambiente](ambiente.md) para versões e instruções de desenvolvimento no Windows.

## Testes, CI e SonarQube Cloud

Com Docker disponível, execute `./mvnw -B -ntp clean verify` em `backend/` para rodar testes unitários e de integração com PostgreSQL via Testcontainers. O relatório de cobertura fica em `backend/target/site/jacoco/`. No Windows, use `.\mvnw.cmd` no lugar de `./mvnw`.

Em `frontend/`, rode os comandos abaixo. A cobertura fica em `frontend/coverage/` e o relatório de navegação em `frontend/playwright-report/`. O smoke Chromium verifica a navegação inicial. O [roteiro de demonstração](demonstracao.md) exercita a aplicação completa com API e banco.

```sh
npm ci
npm run lint
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```

O [workflow no GitHub Actions](https://github.com/marcellmoura/monitoramento-precos-estoque/actions/workflows/ci.yml) executa builds, testes e os Quality Gates em PRs para `main` e após o merge. Abra uma execução e selecione **Build e testes** para ver os logs e o resultado de cada etapa. Os relatórios de diagnóstico e os pacotes aprovados ficam no resumo da execução. Um exemplo aprovado está no [PR #81](https://github.com/marcellmoura/monitoramento-precos-estoque/pull/81) e na [execução de CI correspondente](https://github.com/marcellmoura/monitoramento-precos-estoque/actions/runs/45134191490).

Consulte o status e a cobertura nos painéis do [backend](https://sonarcloud.io/dashboard?id=marcellmoura_monitoramento-precos-estoque_backend) e do [frontend](https://sonarcloud.io/dashboard?id=marcellmoura_monitoramento-precos-estoque_frontend). A CI aguarda os dois Quality Gates antes de publicar o pacote da aplicação. Detalhes em [Integração contínua](ci.md).
