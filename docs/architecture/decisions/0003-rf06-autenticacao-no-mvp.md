# 0003. Inclusão do RF06 (Autenticação e Interação do Usuário) no MVP

Date: 2026-11-14
Status: Aprovado
Task: KAN-28

## Context

A documentação do projeto apresentava definições conflitantes sobre autenticação no MVP:

- O *Project plan* do Confluence previa acesso livre sem login, com "favoritos salvos no dispositivo, sem necessidade de conta" como item desejável.
- A página *Requisitos do Sistema* do Confluence listava apenas RF01 a RF05 e o RNF01 sem autenticação.
- O `CONTEXT.md` e o `GLOSSARY.md` do repositório já incluíam o **RF06 — Autenticação e Interação do Usuário** e as entidades `User` e `UserReview`.

No código, `User` (com `SavedPlaceIds`), `UserReview`, `IUserRepository`, `IUserReviewRepository` e `InMemoryUserRepository` existem no domínio e na infraestrutura, mas nenhum endpoint os utiliza. No frontend, os itens "Favoritos" e "Perfil" da navegação e o botão de favoritar dos cards ainda não têm comportamento.

Era necessário decidir se o RF06 entra no MVP antes de modelar a persistência (KAN-32), que depende das entidades que farão parte do banco.

## Decision

1. **O RF06 entra no MVP.**
2. **Dois modos de acesso:**
   - **Visitante (sem login):** acesso exclusivamente de visualização. Consulta o catálogo de lugares, a agenda de eventos, a busca e os filtros, sem cadastro.
   - **Usuário autenticado (`User`):** além da visualização, pode executar ações.
3. **Toda ação do usuário exige login**, incluindo:
   - favoritar/salvar lugares (`User.SavedPlaceIds`);
   - avaliar estabelecimentos (`UserReview`, nota de 1 a 5 e comentário opcional).
4. **Não haverá favoritos salvos apenas no dispositivo** para visitantes. O item correspondente do *Project plan* deixa de valer.
5. O **RNF01** permanece: todos os endpoints de leitura continuam 100% públicos; a autenticação é exigida somente nos endpoints de ação.

## Consequences

- **Domínio:** `User`, `UserReview`, `Place.ApplyUserReview` e os testes de domínio correspondentes permanecem e passam a fazer parte do escopo do MVP.
- **Persistência (KAN-32):** o modelo do banco inclui usuários, avaliações de usuários e lugares salvos, além de `Place`, `Event`, `Partner` e `PartnerReview`.
- **Autenticação:** o mecanismo de login (por exemplo, ASP.NET Core Identity com JWT ou provedor externo como Google) ainda não está definido e deve ser tratado em uma task própria, com registro em ADR.
- **LGPD:** nome e e-mail de usuários passam a ser dados pessoais armazenados pela plataforma, exigindo política de privacidade e termo de uso revisados pelo jurídico antes do lançamento.
- **Frontend:** o botão de favoritar e os itens "Favoritos" e "Perfil" devem direcionar o visitante para o login; telas de login/cadastro, perfil e avaliação entram no escopo do MVP.
- **Documentação:** `CONTEXT.md` e `GLOSSARY.md` foram alinhados a esta decisão; as páginas *Requisitos do Sistema* e *Project plan* do Confluence devem ser atualizadas para incluir o RF06 e remover "favoritos salvos no dispositivo, sem conta".
