# Registros de Decisões Arquiteturais (ADRs)

Este diretório contém os Architecture Decision Records (ADRs) do projeto **YupAchei**.

---

## Estrutura de um ADR

Toda decisão arquitetural significativa que altere padrões, tecnologias ou limites arquiteturais deve ser registrada utilizando o formato:

- **Título:** Número sequencial e nome descritivo (ex.: `0001-adocao-clean-architecture.md`).
- **Status:** Proposto | Aprovado | Rejeitado | Substituído.
- **Contexto:** Qual é o problema ou necessidade técnica que motivou a decisão?
- **Decisão:** O que foi decidido e qual abordagem será implementada?
- **Consequências:** Quais são os benefícios obtidos e as limitações/custos assumidos?

---

## Decisões Atuais

- **0001-adocao-clean-architecture-dotnet-react:** Adotada a Clean Architecture para o backend .NET 10 e arquitetura modular em React + TypeScript para o frontend, mantendo independência de implantação.
- **0002-codebase-language-english:** Identificadores de código em inglês; textos de negócio e documentação em português.
- **[0003-rf06-autenticacao-no-mvp](0003-rf06-autenticacao-no-mvp.md):** O RF06 entra no MVP. Visitantes sem login apenas visualizam; favoritar e avaliar exigem login (KAN-28).
- **[0004-mapa-leaflet-openstreetmap](0004-mapa-leaflet-openstreetmap.md):** Mapa do frontend com Leaflet, tiles do OpenStreetMap tingidos na cor da marca e carregamento sob demanda.
- **[0005-admin-api-integracao-e-autenticacao-provisoria](0005-admin-api-integracao-e-autenticacao-provisoria.md):** Endpoints `/api/admin/*`, invalidação de `OutputCache`, proteção provisória por `X-Admin-Key` no servidor e upload via `IMediaStorageService`.

