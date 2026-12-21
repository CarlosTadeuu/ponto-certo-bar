# 🍺 Ponto Certo Bar — app de pedidos

App para celular que organiza os pedidos do **Ponto Certo Bar**, em Belo Horizonte.
O bar aparece visto de cima, em pixel art (no estilo Habbo), com as três áreas:
**6 mesas na calçada**, **5 mesas no salão** e **3 lugares no balcão**.

Toque numa mesa para abrir o pedido. Quando a mesa tem pedido, os clientes
aparecem sentados e as comidas e bebidas aparecem em cima dela. Com o banco de
dados ligado, **todos os celulares do bar veem as mesmas mesas, preços e vendas**,
e a conta pode ser cobrada direto na **maquininha do Mercado Pago** (crédito,
débito ou Pix).

🔗 **App no ar:** [ponto-certo-bar.vercel.app](https://ponto-certo-bar.vercel.app)

> Feito com React 19 + Vite, funções na Vercel, banco Upstash Redis e a API Point do Mercado Pago.

## Sumário

- [Do Figma para o código](#do-figma-para-o-código)
- [O app pronto](#o-app-pronto)
- [O que o app faz](#o-que-o-app-faz)
- [Como usar no dia a dia](#como-usar-no-dia-a-dia)
- [Como funciona por dentro](#como-funciona-por-dentro)
- [Banco de dados](#banco-de-dados-os-celulares-iguais)
- [Maquininha do Mercado Pago](#maquininha-do-mercado-pago-point)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Segurança](#segurança)
- [Quanto custa](#quanto-custa)
- [Como rodar no computador](#como-rodar-no-computador)
- [Onde fica cada coisa](#onde-fica-cada-coisa)
- [Coisas fáceis de mudar](#coisas-fáceis-de-mudar)
- [Bom saber](#bom-saber)

---

## Do Figma para o código

O layout nasceu no Figma. As cenas em pixel art de cada área foram a base
de tudo: o app usa essas mesmas imagens e desenha por cima os clientes,
os pedidos e os botões das mesas.

| | Externa | Interna | Balcão | Cardápio |
|---|---|---|---|---|
| **Figma** | <img src="docs/figma/01-externa.png" width="170"> | <img src="docs/figma/02-interna.png" width="170"> | <img src="docs/figma/03-balcao.png" width="170"> | <img src="docs/figma/04-cardapio.png" width="170"> |

O que mudou do Figma para o app:

- **"Boteco do Bairro"** virou **Ponto Certo Bar**.
- A parte de **apresentação** embaixo da cena virou um **resumo útil**:
  mesas ocupadas, total em aberto e quanto já foi fechado no dia.
- A placa de giz da calçada mostra o **almoço do dia**, que muda sozinho
  pelo calendário (domingo e segunda: tropeiro, sábado: feijoada...).
- O salão ganhou a **5ª mesa** e o balcão ficou com **3 lugares**.
- Entraram uma **5ª aba (Admin)** e os ícones dos produtos em pixel art,
  desenhados no mesmo estilo das cenas.

## O app pronto

| Calçada | Pedido da mesa | Busca | Cardápio |
|---|---|---|---|
| <img src="docs/app/01-externa.png" width="180"> | <img src="docs/app/02-mesa-adicionar.png" width="180"> | <img src="docs/app/03-busca.png" width="180"> | <img src="docs/app/04-cardapio.png" width="180"> |

| Admin | Fechar conta na maquininha | Valor avulso | Senha, banco e maquininha |
|---|---|---|---|
| <img src="docs/app/05-admin.png" width="180"> | <img src="docs/app/06-fechar-conta.png" width="180"> | <img src="docs/app/07-valor-avulso.png" width="180"> | <img src="docs/app/08-admin-banco.png" width="180"> |

## O que o app faz

- **Mesas:** abrir pedido (a mesa começa com 1 pessoa), somar e tirar itens, mudar o número de pessoas,
  mudar o preço de um item, **½** (meia porção) e **valor avulso**
  (ex.: "meia porção de fritas", R$ 9,00).
- **Busca:** na mesa e no cardápio, digite o começo das palavras, sem acento mesmo
  ("pao" acha Pão de Queijo, "coca 2" acha Coca-Cola 2L, "ks" acha os KS). O mais
  parecido aparece primeiro: quem tem a palavra no nome vem antes de quem só tem
  na descrição ou na categoria. Na mesa, entre os parecidos, o mais vendido vem antes.
- **Mais vendidos:** em **Adicionar itens** (na opção **Todos**), os 6 produtos
  que mais saíram nos últimos 7 dias aparecem em cima, em **★ Mais vendidos**.
  Os outros vêm logo abaixo, em **Todos os produtos**, sem repetir. A conta usa as
  vendas que os dois celulares já têm (a mesma semana que o banco baixa) e deixa
  o valor avulso de fora.
- **Fechar conta:** serviço de 10%, divisão entre pessoas e a forma de
  pagamento: **Crédito, Débito, Pix ou Dinheiro**.
- **Maquininha:** crédito, débito e Pix vão sozinhos para a Point Smart
  (no Pix ela mesma mostra o QR Code) e a conta fecha quando o cliente paga.
  Dá para sair da janela e atender outra mesa enquanto isso: o app continua
  esperando o pagamento e fecha a mesa certa. No mapa, a mesa que está sendo
  cobrada mostra um cartãozinho e, no resumo, "na maquininha".
- **Cardápio:** os 80 produtos do bar em 6 categorias (Cervejas, Doses e drinks,
  Sem álcool, Porções, Pratos e caldos, Café e lanches). Dá para criar
  categorias, trocar foto, nome e preço. Produto sem preço aparece com o aviso
  **"Sem preço"**. No topo ficam a **busca** e o botão **+ Novo produto**, e essa
  barra acompanha a rolagem da lista. Se a busca não achar nada, dá para
  cadastrar o produto ali mesmo, com o nome já preenchido.
- **Preço estilo banco:** os números entram pela direita (1 → 0,01 → 0,10 → 1,00).
- **Admin:** total vendido no dia, média por conta, vendas por área e por forma
  de pagamento, os 5 mais vendidos (e "ver todos"), cada conta item por item,
  dias anteriores (◀ ▶) e apagar vendas, com "Desfazer".
- **Banco de dados:** os celulares conectados veem as mesmas mesas, preços e
  vendas, mesmo quando duas pessoas mexem na mesma mesa.
- **Funciona no celular como app:** abra no navegador e use
  "Adicionar à tela inicial".

## Como usar no dia a dia

1. **Abrir mesa:** toque na mesa → **Adicionar itens** → toque nos produtos
   (ou busque pelo nome). Para algo fora do cardápio, use **+ Valor avulso**.
2. **Mudar o pedido:** aba **Pedido** → **–/+** na quantidade, **½** para
   meia porção ou toque no preço para trocar o valor.
3. **Fechar a conta:** **Fechar conta** → serviço e divisão (se precisar) →
   forma de pagamento → **Cobrar na maquininha** (ou **Confirmar pagamento**
   no dinheiro). Enquanto o cliente paga, pode fechar a janela e ir para outra
   mesa.
4. **Mudar um preço:** aba **Cardápio** → digite o nome na busca → toque no
   produto → novo preço → **Salvar produto**.
5. **Ver o caixa:** aba **Admin**.

A bolinha ao lado da hora mostra o banco de dados:
🟢 sincronizado · 🟡 enviando · 🔴 sem internet (as mudanças esperam e vão quando a internet voltar).

## Como funciona por dentro

O celular nunca fala direto com o banco nem com o Mercado Pago. Ele chama as
**funções da pasta `/api`**, que rodam na Vercel e guardam as chaves secretas.
Toda chamada leva a **senha do app**.

```mermaid
flowchart LR
    A["📱 Celular 1"] -- "senha do app" --> API
    B["📱 Celular 2"] -- "senha do app" --> API
    subgraph Vercel
        API["Funções /api"]
    end
    API --> DB[("Upstash Redis<br/>mesas · cardápio · vendas")]
    API --> MP["Mercado Pago"]
    MP --> P["Point Smart"]
```

## Banco de dados (os celulares iguais)

O banco é o **Upstash Redis**, criado pela própria Vercel (Storage). Ele guarda
tudo como "chave → valor":

| Chave no banco | O que guarda |
|---|---|
| `pc:versoes` | contadores de mudança: mesas, cardápio e vendas |
| `pc:mesas` | cada mesa (`externa:1`, `balcao:3`...) e sua **revisão** |
| `pc:docs` | o cardápio e as categorias |
| `pc:vendas:2026-12-04` | as contas fechadas de cada dia |

Como a sincronização funciona (`src/hooks/useBanco.js`):

1. O celular continua guardando tudo nele, então o app abre rápido e aguenta a internet piscando.
2. Cada mudança entra numa **fila** e vai para o banco, uma de cada vez. Sem internet, a fila espera.
3. A cada **5 s** (com movimento) ou **15 s** (parado) o app pergunta ao banco se algo mudou: são só
   uns **contadores**, bem barato. Se mudou, ele baixa a parte nova. Com a tela apagada, não pergunta.
4. Se os dois celulares mexem na **mesma mesa** ao mesmo tempo, o banco recusa a segunda gravação
   (conflito **409**) e o app refaz a mudança em cima da versão nova. Nenhum pedido se perde.
5. Cada mudança tem um **número único**: se a internet cair depois de o banco salvar, o app tenta
   de novo, vê o número lá e não conta o item duas vezes.

```mermaid
sequenceDiagram
    participant A as Celular 1
    participant API as /api (Vercel)
    participant DB as Upstash Redis
    participant B as Celular 2
    A->>API: POST /api/mesas (Mesa 3 + 1 Brahma, revisão 4)
    API->>DB: salva só se a revisão ainda for 4
    DB-->>API: ok, agora é a revisão 5
    loop a cada 5 s (com movimento) ou 15 s (parado)
        B->>API: GET /api/sync
        API-->>B: o contador das mesas mudou
    end
    B->>API: GET /api/mesas
    API-->>B: Mesa 3 com a Brahma
```

| Arquivo | O que faz |
|---|---|
| `api/_seguranca.js` | confere a senha do app em todas as funções |
| `api/_banco.js` | abre o banco e salva "só se ninguém mudou antes" (script Lua) |
| `api/sync.js` | os contadores de mudança (o app pergunta isto toda hora) |
| `api/mesas.js` | baixa todas as mesas / salva uma mesa |
| `api/cardapio.js` | baixa / salva o cardápio e as categorias |
| `api/vendas.js` | vendas por dia: baixar, salvar e apagar |
| `api/iniciar.js` | o primeiro celular manda os dados dele para o banco vazio |
| `src/hooks/useBanco.js` | o lado do celular: fila, perguntas, conflitos e "sem internet" |

**Criar o banco (uma vez só):**

1. Na Vercel, abra o projeto → **Storage** → **Create Database** → **Upstash for Redis** → plano **Free**.
2. Conecte o banco ao projeto **ponto-certo-bar** (a Vercel cria `KV_REST_API_URL` e `KV_REST_API_TOKEN`).
3. Faça um novo deploy (Deployments → ⋯ → Redeploy).
4. No celular com os **preços certos**: **Admin → Senha do app → Salvar senha →
   Banco de dados → Conectar este celular → Sim, enviar os dados deste celular**.
5. Nos outros celulares: **Admin → Senha do app → Salvar senha → Conectar este celular**
   (eles baixam tudo do banco).

## Maquininha do Mercado Pago (Point)

Ao fechar a conta, você escolhe **Crédito, Débito, Pix ou Dinheiro**.
Crédito, débito e Pix vão sozinhos para a maquininha (no Pix ela mostra o
QR Code). O app pergunta a cada 2,5 s se o cliente já pagou e fecha a conta
sozinho. Se o cliente desistir, tem **Cancelar cobrança** e **Recebi de outro jeito**.
Dinheiro fecha direto.

| Arquivo | O que faz |
|---|---|
| `api/_mercadopago.js` | confere a senha do app e a chave, e chama o Mercado Pago |
| `api/maquininhas.js` | lista as maquininhas Point da conta |
| `api/maquininha-modo.js` | troca o modo: **app (PDV)** ou **normal** |
| `api/cobrar.js` | manda a cobrança (crédito, débito ou Pix) |
| `api/cobranca.js` | vê se já foi paga, ou cancela |
| `src/utils/maquininha.js` | formas de pagamento e o lado do celular |

**Configurar (uma vez só):**

1. No **Mercado Pago Developers**, com a **mesma conta da maquininha**, crie uma aplicação e
   copie o **Access Token de produção** (começa com `APP_USR-` e é o mais comprido;
   não é a Public Key nem o Client Secret).
2. Na Vercel: projeto → Settings → Environment Variables → crie `MP_ACCESS_TOKEN`.
3. Faça um novo deploy (Deployments → ⋯ → Redeploy).
4. No app: **Admin → Maquininha Mercado Pago → Procurar maquininhas →
   Ativar modo app** (se precisar) → **reinicie a maquininha** → **Usar esta**.

> No **modo app (PDV)** a maquininha **não aceita valor digitado**: só recebe as
> cobranças do app. Para digitar de novo (ex.: a internet caiu), vá em Admin →
> **Modo normal** e reinicie a maquininha. Toda troca de modo pede reiniciar.

## Variáveis de ambiente

Ficam na Vercel: projeto → **Settings → Environment Variables**. Depois de criar ou
mudar uma variável, é preciso fazer um **novo deploy**.

| Variável | Quem cria | Para quê |
|---|---|---|
| `SENHA_DO_APP` | você (invente uma senha comprida) | protege todas as funções `/api` |
| `MP_ACCESS_TOKEN` | você (Mercado Pago Developers) | cobrar na maquininha |
| `KV_REST_API_URL` e `KV_REST_API_TOKEN` | a Vercel, ao ligar o Upstash | banco de dados |

## Segurança

- As chaves (Mercado Pago e banco) ficam **só na Vercel**. Elas não estão no código,
  no GitHub nem no celular. Marque as variáveis como **Sensitive**.
- As funções `/api` só respondem com a **senha do app** certa. A senha fica salva em
  cada celular (aba Admin). Se um celular sumir, troque a `SENHA_DO_APP` na Vercel e
  faça um novo deploy.
- Se o Access Token aparecer em algum lugar (print, chat, commit), gere outro no
  Mercado Pago e troque na Vercel.
- Arquivos `.env` nunca vão para o GitHub (estão no `.gitignore`).

## Quanto custa

- **Vercel (Hobby):** grátis.
- **Upstash Redis (Free):** grátis até 256 MB e 500 mil comandos por mês. O app só
  pergunta com a tela ligada: nos testes, dois celulares parados usaram 6 comandos
  a cada 30 segundos.
- **Mercado Pago:** a API não cobra nada a mais. Só as taxas normais da maquininha.

## Como rodar no computador

Abra a pasta no VS Code, abra o terminal (Ctrl + ') e digite:

```bash
npm install
npm run dev
```

O terminal mostra dois endereços:

- `Local` → abra no navegador do computador
- `Network` → abra no navegador do celular (o celular precisa estar no mesmo Wi-Fi)

Com `npm run dev` o app funciona normalmente, mas **sem** banco de dados e **sem**
maquininha: as funções `/api` só rodam na Vercel. Para testá-las no computador:

```bash
npm install -g vercel
vercel login
vercel link                  # escolha o projeto ponto-certo-bar
vercel env pull .env.local   # baixa as variáveis (fica só no seu computador)
vercel dev
```

> Variáveis marcadas como **Sensitive** não descem no `vercel env pull`:
> coloque-as à mão no `.env.local` se precisar.

**Publicar:** é só enviar para o GitHub. A Vercel publica sozinha em cerca de 1 minuto.

```bash
git add .
git commit -m "o que você mudou"
git push
```

## Onde fica cada coisa

```
api/                         funções que rodam na Vercel (o "back-end")
├── _seguranca.js            confere a senha do app
├── _banco.js                conversa com o Upstash Redis
├── _mercadopago.js          conversa com o Mercado Pago
├── sync.js · mesas.js · cardapio.js · vendas.js · iniciar.js      banco de dados
└── maquininhas.js · maquininha-modo.js · cobrar.js · cobranca.js  maquininha
docs/                        imagens deste README (Figma e app)
src/
├── main.jsx                 liga o React na página e carrega as fontes
├── App.jsx                  o "cérebro": guarda as mesas, o cardápio e as ações
├── styles.css               cores e tamanhos (copiados do Figma)
├── components/
│   ├── Cabecalho.jsx        topo: "01 / NA CALÇADA", hora e a bolinha do banco
│   ├── Cena.jsx             o desenho da área + clientes + comidas + botões das mesas
│   ├── ResumoArea.jsx       embaixo do desenho: total em aberto e mesas ocupadas
│   ├── Navegacao.jsx        barra de baixo (Externa, Interna, Balcão, Cardápio, Admin)
│   ├── PainelPedido.jsx     janela da mesa: pedido, busca, valor avulso, fechar conta
│   ├── TelaCardapio.jsx     tela 04 do Figma (busca, + Novo produto e a lista)
│   ├── CampoBusca.jsx       campo de busca (usado na mesa e no cardápio)
│   ├── EditorProduto.jsx    formulário de novo produto / editar produto
│   ├── GerenciarCategorias.jsx  criar, renomear, ordenar e excluir categorias
│   ├── TelaAdmin.jsx        tela 05: vendas do dia, mais vendidos e apagar vendas
│   ├── ConfigSenha.jsx      Admin: a senha do app
│   ├── ConfigBanco.jsx      Admin: conectar o celular ao banco
│   ├── ConfigMaquininha.jsx Admin: escolher a maquininha e o modo
│   ├── PixelSprite.jsx      desenha a pixel art feita com texto
│   ├── CampoDinheiro.jsx    campo de preço estilo banco (os números entram pela direita)
│   └── ...                  peças pequenas (Folha, Contador, CampoPreco...)
├── data/
│   ├── ambientes.js         as 3 áreas e o NOME DO BAR
│   ├── lugares.js           onde fica cada mesa no desenho (coordenadas)
│   ├── cardapio.js          cardápio real do bar e as 6 categorias
│   ├── almoco.js            almoço de cada dia da semana (placa e Prato do dia)
│   ├── pedido.js            como um produto vira um item do pedido
│   ├── mesas.js             mesas vazias e mesas de exemplo
│   ├── vendas.js            contas do dia, somas e ranking dos mais vendidos
│   └── sprites.js           pixel art dos produtos e dos clientes
├── hooks/
│   ├── useSalvo.js          igual ao useState, mas salva no navegador
│   ├── useAgora.js          relógio que se atualiza sozinho
│   ├── useBanco.js          sincronização com o banco (fila, conflitos, sem internet)
│   └── useCobrancas.js      o "caixa": espera os pagamentos da maquininha, mesmo fora da mesa
└── utils/
    ├── servidor.js          chama as funções /api (sempre com a senha do app)
    ├── maquininha.js        formas de pagamento e cobrança na maquininha
    ├── texto.js             busca sem acento (o mais parecido primeiro)
    ├── teclado.js           botões que funcionam no 1º toque com o teclado aberto
    └── ...                  dinheiro, tempo, foto e id
```

## Coisas fáceis de mudar

- **Nome do bar:** `NOME_DO_BAR` em `src/data/ambientes.js`
- **Cardápio e categorias da primeira vez:** `src/data/cardapio.js`
  (depois, tudo se muda pelo próprio app, na aba Cardápio)
- **Cores:** as variáveis no começo de `src/styles.css`
- **Desenhos:** cada letra em `src/data/sprites.js` é um pixel (veja a `PALETA`)
- **Almoço de cada dia:** `src/data/almoco.js` (a placa e o Prato do dia leem daqui)
- **Posição e número de uma mesa:** `src/data/lugares.js`
  (na calçada, as ímpares 1, 3 e 5 ficam do lado direito)
- **Ritmo da sincronização:** `RAPIDO` e `DEVAGAR` em `src/hooks/useBanco.js`

## Bom saber

- Use sempre o endereço principal, **ponto-certo-bar.vercel.app**. Cada deploy também
  ganha um endereço próprio ("…projects.vercel.app") congelado naquela versão.
- Sem o banco ligado, as mesas e as vendas ficam só no navegador do aparelho (localStorage).
  Com o banco ligado, o localStorage vira uma cópia rápida e o **banco é quem manda**.
  O celular guarda as últimas 2000 contas fechadas e baixa a última semana do banco;
  dias mais antigos são baixados quando você abre o dia na aba Admin.
- **Desconectar** um celular do banco não apaga nada: ele só para de sincronizar.
- O cardápio fica salvo na chave `pontocerto:cardapio-v2`. Na primeira vez,
  o app junta o cardápio de verdade com os produtos que você tinha criado
  (ou mudado) no cardápio de exemplo antigo.
- As cenas em pixel art vieram do Figma. A 5ª mesa do salão
  (`mesa-extra.png`) foi copiada de outra mesa do próprio desenho, e o texto
  antigo da placa da calçada foi apagado para o app escrever o almoço do dia.
- Fontes: Pixelify Sans, Inter, Silkscreen e Jersey 10 (todas com licença livre OFL).
  No Pixelify Sans os números se confundem (3, 8, 6, 2...) e o C parece um O.
  Por isso os números vêm da Jersey 10 e o C vem da Silkscreen (ver o começo
  do `styles.css`). A placa de giz também usa a Jersey 10.
