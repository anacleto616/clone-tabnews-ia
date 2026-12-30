# Contexto do projeto

O **clone-tabnews-ia** é uma implementação do TabNews (https://tabnews.com.br) para acompanhar o curso.dev (https://curso.dev), utilizando agentes de IA no desenvolvimento.

## GitHub Flow

Siga sempre o GitHub Flow. Antes de iniciar qualquer alteração, atualize a `main` local com a `origin/main` e crie uma branch de trabalho a partir da `main` atualizada. Faça os commits nessa branch e abra um pull request para a `main`. Após o merge, volte para a `main`, atualize-a e apague a branch de trabalho tanto localmente quanto no remoto.

## Testes de rotas

Toda rota deve ter um teste E2E que faça uma requisição HTTP ao servidor real da aplicação e use uma instância real do PostgreSQL. Não substitua o servidor nem o banco por mocks.
