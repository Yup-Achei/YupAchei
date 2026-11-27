# Mapa do App — O Que Precisa Mudar Antes de Produção

**Resumo:** o mapa funciona hoje sem chave e sem custo, mas **não está pronto para produção**. Antes de lançar para o público, alguém precisa contratar (mesmo que no plano gratuito) um serviço de mapas e trocar uma configuração.

---

## 1. Como o mapa funciona (em duas peças)

Pense no mapa como um **porta-retratos** e uma **foto**:

- **O porta-retratos é o Leaflet.** É uma biblioteca de código aberto, instalada no projeto. Ela desenha a moldura, os botões de zoom e o pin roxo. **É grátis e nunca precisa de chave.**
- **A foto são os "tiles".** São as imagens quadradas das ruas, que o navegador baixa de um servidor na internet enquanto a pessoa olha o mapa. **É aqui que entra a questão da chave e do limite de uso.**

Cada vez que alguém abre a tela de um local, o navegador baixa de 4 a 12 dessas imagens. Com muitos usuários, isso vira muitas requisições.

---

## 2. O que usamos hoje

Hoje as imagens vêm do servidor público do **OpenStreetMap** (`tile.openstreetmap.org`):

- ✅ Não pede chave, cadastro nem cartão.
- ✅ Perfeito para desenvolvimento, testes e stage com pouca gente.
- ⚠️ É mantido por **voluntários e doações**. Não existe garantia de que vai estar no ar.
- ⚠️ As regras de uso deles proíbem **"uso pesado"**, sem dizer um número exato. Se o app crescer, eles podem **bloquear nosso site sem aviso**, e o mapa aparece **em branco**.

Ou seja: **funciona hoje, mas pode parar de funcionar justamente quando o app estiver fazendo sucesso.**

---

## 3. Por que não usamos um serviço com chave desde já?

Porque ainda estamos no MVP, com dados de exemplo e pouco acesso. Contratar agora significaria criar conta, cadastrar domínio e gerenciar chave antes de ter usuários. Optamos por deixar simples e **registrar a pendência aqui**.

> A CARTO, primeira opção testada, passou a exigir chave. Por isso ela aparece citada no ADR.

---

## 4. O que fazer antes de produção (checklist)

1. **Escolher um provedor de mapas com chave.** Todos têm plano gratuito para começar e cobram só acima de um limite mensal:
   - [MapTiler](https://www.maptiler.com/cloud/pricing/)
   - [Stadia Maps](https://stadiamaps.com/pricing/)
   - [CARTO Basemaps](https://carto.com/basemaps)
2. **Criar a conta e gerar a chave**, liberando só os domínios do YupAchei (stage e produção). Assim, se alguém copiar a chave, ela não funciona em outro site.
3. **Trocar a URL dos tiles** em `frontend/src/features/places/components/PlaceMap.tsx` (constantes `TILE_URL` e `TILE_ATTRIBUTION`). É a única mudança de código.
4. **Conferir o crédito no rodapé do mapa.** Todo provedor exige que o nome dele (e do OpenStreetMap) apareça.
5. **Configurar um alerta de consumo** no painel do provedor, para saber antes de chegar ao limite.

> Sobre a chave: chaves de mapa são **públicas por natureza** (ficam visíveis no navegador). A proteção vem da **restrição de domínio** do passo 2, não de esconder a chave.

---

## 5. Perguntas rápidas

**O mapa vai quebrar em stage?**
Muito improvável, porque o tráfego é pequeno.

**E em produção?**
Pode quebrar se o tráfego crescer e o OpenStreetMap nos bloquear. Por isso o checklist acima é **obrigatório antes do lançamento**.

**Quanto custa?**
No começo, provavelmente nada, porque os planos gratuitos cobrem dezenas a centenas de milhares de imagens por mês. Só paga se o app crescer bastante, e o painel avisa antes.

**O botão "Ver no mapa" também é afetado?**
Não. Ele abre o Google Maps, que é outro serviço e não depende disso.

---

## 6. Opção anotada para o futuro: mapa vetorial (MapLibre + OpenFreeMap)

Testamos um segundo tipo de mapa e **escolhemos ficar com o atual por ser mais leve**. Fica a anotação para não esquecer:

- **O que é:** em vez de baixar "fotos" prontas das ruas, o navegador baixa os **dados** (ruas, rios, trilhos) e desenha o mapa na hora. A biblioteca é o **MapLibre** e os dados vêm do **OpenFreeMap**.
- ✅ **Grátis e sem chave**, sem limite de acessos anunciado.
- ✅ **Dá para escolher o que aparece:** esconder a linha de trem, pintar ruas, rios e parques com as cores exatas da marca.
- ✅ Texto e ruas ficam nítidos em qualquer zoom.
- ⚠️ **Bem mais pesado:** cerca de **1 MB** de código a mais para o celular baixar, contra uns 150 kB do mapa atual.
- ⚠️ O OpenFreeMap também vive de doações, sem garantia de funcionamento.

**Quando vale reconsiderar:** quando a tela de busca (`/busca`) com vários pins estiver pronta, ou se o visual do mapa passar a importar mais que a velocidade de carregamento.

---

Detalhes técnicos da decisão: [ADR 0004](../architecture/decisions/0004-mapa-leaflet-openstreetmap.md).
