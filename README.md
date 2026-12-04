# 🍺 Ponto Certo Bar — app de pedidos

App para celular que organiza os pedidos do **Ponto Certo Bar**, em Belo Horizonte.
O bar aparece visto de cima, em pixel art (no estilo Habbo), com as três áreas:
**6 mesas na calçada**, **5 mesas no salão** e **3 lugares no balcão**.

Toque numa mesa para abrir o pedido. Quando a mesa tem pedido, os clientes
aparecem sentados e as comidas e bebidas aparecem em cima dela.

🔗 **App no ar:** [ponto-certo-bar.vercel.app](https://ponto-certo-bar.vercel.app)

> Feito com React 19 + Vite. Sem back-end: tudo fica salvo no próprio celular.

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

| Calçada | Pedido da mesa | Busca | Cardápio | Admin |
|---|---|---|---|---|
| <img src="docs/app/01-externa.png" width="160"> | <img src="docs/app/02-mesa-adicionar.png" width="160"> | <img src="docs/app/03-busca.png" width="160"> | <img src="docs/app/04-cardapio.png" width="160"> | <img src="docs/app/05-admin.png" width="160"> |

## O que o app faz

- **Mesas:** abrir pedido, somar e tirar itens, meia porção, **valor avulso** (ex.: meia porção de fritas, R$ 9,00), mudar o preço de
  um item, número de pessoas, serviço de 10% e divisão da conta.
- **Cardápio:** os 80 produtos do bar em 6 categorias (Cervejas, Doses e drinks,
  Sem álcool, Porções, Pratos e caldos, Café e lanches). Dá para criar
  categorias, trocar foto, nome e preço.
- **Busca:** na mesa, digite parte do nome, sem acento mesmo
  ("pao" acha Pão de Queijo).
- **Preço estilo banco:** os números entram pela direita (1 → 0,01 → 0,10 → 1,00).
- **Admin:** total vendido no dia, média por conta, vendas por área,
  os 5 mais vendidos (e "ver todos"), cada conta item por item e o botão
  para apagar vendas, com "Desfazer".
- **Funciona no celular como app:** abra no navegador e use
  "Adicionar à tela inicial".



## Banco de dados (os dois celulares iguais)

Com o banco ligado, **mesas, cardápio, preços e vendas** ficam iguais em todos os
celulares conectados. O banco é o **Upstash Redis** (grátis: 256 MB e 500 mil
comandos por mês), criado pela própria Vercel.

Como a sincronização funciona (`src/hooks/useBanco.js`):

1. O celular continua guardando tudo nele, então o app abre rápido e aguenta a internet piscando.
2. Cada mudança entra numa **fila** e vai para o banco, uma de cada vez. Sem internet, a fila espera.
3. A cada 5 s (com movimento) ou 15 s (parado) o app pergunta ao banco se algo mudou: são só
   uns **contadores**, bem barato. Se mudou, ele baixa a parte nova. Com a tela apagada, não pergunta.
4. Se os dois celulares mexem na **mesma mesa** ao mesmo tempo, o banco avisa (conflito 409) e
   o app refaz a mudança em cima da versão nova. Nenhum pedido se perde.
5. Cada mudança tem um número único: se a resposta se perder, o app não conta duas vezes.

| Arquivo | O que faz |
|---|---|
| `api/_banco.js` | abre o banco e salva "só se ninguém mudou antes" (script Lua) |
| `api/_seguranca.js` | confere a senha do app em todas as funções |
| `api/sync.js` | os contadores de mudança (o app pergunta isto toda hora) |
| `api/mesas.js` | baixa todas as mesas / salva uma mesa |
| `api/cardapio.js` | baixa / salva o cardápio e as categorias |
| `api/vendas.js` | vendas por dia: baixar, salvar e apagar |
| `api/iniciar.js` | o primeiro celular manda os dados dele para o banco vazio |

**Criar o banco (uma vez só):**
1. Na Vercel, abra o projeto → **Storage** → **Create Database** → **Upstash for Redis** → plano **Free**.
2. Conecte o banco ao projeto **ponto-certo-bar** (a Vercel cria `KV_REST_API_URL` e `KV_REST_API_TOKEN`).
3. Faça um novo deploy (Deployments → ⋯ → Redeploy).
4. No celular com os preços certos: **Admin → Senha do app → Banco de dados → Conectar →
   Sim, enviar os dados deste celular**.
5. Nos outros celulares: **Admin → Senha do app → Conectar** (eles baixam do banco).

A bolinha ao lado da hora mostra o banco: 🟢 sincronizado · 🟡 enviando · 🔴 sem internet.

## Maquininha do Mercado Pago (Point)

Ao fechar a conta, você escolhe **Crédito, Débito, Pix ou Dinheiro**.
Crédito, débito e Pix vão sozinhos para a maquininha (no Pix ela mostra o
QR Code). A conta fecha sozinha quando o cliente paga. Dinheiro fecha direto.

Como funciona por dentro:

```
celular (app)  →  /api na Vercel (guarda a chave secreta)  →  Mercado Pago  →  maquininha
```

| Arquivo | O que faz |
|---|---|
| `api/_mercadopago.js` | confere a senha do app e chama o Mercado Pago |
| `api/maquininhas.js` | lista as maquininhas Point da conta |
| `api/maquininha-modo.js` | troca o modo: **PDV** (só recebe do app) ou **normal** (digita na maquininha) |
| `api/cobrar.js` | manda a cobrança (crédito, débito ou Pix) |
| `api/cobranca.js` | vê se já foi paga, ou cancela |
| `src/utils/maquininha.js` | o lado do celular que chama essas funções |

**Configurar (uma vez só):**
1. No Mercado Pago Developers, crie uma aplicação e copie o **Access Token de produção**.
2. Na Vercel: projeto → Settings → Environment Variables. Crie:
   - `MP_ACCESS_TOKEN` = o Access Token
   - `SENHA_DO_APP` = uma senha que você inventar
3. Faça um novo deploy (Deployments → ⋯ → Redeploy).
4. No app: aba **Admin** → Maquininha Mercado Pago → digite a senha →
   Procurar → Ativar modo app (se precisar) → reinicie a maquininha → Usar esta.

> No **modo app (PDV)** a maquininha **não aceita valor digitado**: só recebe as
> cobranças do app. Para digitar de novo (ex.: internet caiu), vá em Admin →
> **Modo normal** e reinicie a maquininha. Toda troca de modo pede reiniciar.

> ⚠️ A chave do Mercado Pago **nunca** vai no código nem no GitHub: fica só na Vercel.
> As funções `/api` não rodam com `npm run dev`; para testar no computador use `npx vercel dev`.

## Tecnologias

- **React 19** e **Vite**
- **CSS puro**, com as cores e tamanhos copiados do Figma
- **Pixel art feita com texto:** cada desenho é uma lista de letras, e cada
  letra é a cor de um pixel (veja `src/data/sprites.js`)
- **localStorage** para guardar mesas, cardápio e vendas

## Como rodar no VS Code

Abra a pasta no VS Code, abra o terminal (Ctrl + ') e digite:

```bash
npm install
npm run dev
```

O terminal mostra dois endereços:

- `Local` → abra no navegador do computador
- `Network` → abra no navegador do celular (o celular precisa estar no mesmo Wi-Fi)

## Onde fica cada coisa

```
src/
├── main.jsx               liga o React na página e carrega as fontes
├── App.jsx                o "cérebro": guarda as mesas, o cardápio e as ações
├── styles.css             cores e tamanhos (copiados do Figma)
├── components/
│   ├── Cabecalho.jsx      topo: "01 / NA CALÇADA" e o nome do bar
│   ├── Cena.jsx           o desenho da área + clientes + comidas + botões das mesas
│   ├── ResumoArea.jsx     embaixo do desenho: total em aberto e mesas ocupadas
│   ├── Navegacao.jsx      barra de baixo (Externa, Interna, Balcão, Cardápio, Admin)
│   ├── PainelPedido.jsx   janela da mesa: pedido, adicionar itens, fechar conta
│   ├── TelaCardapio.jsx   tela 04 do Figma (lista de produtos)
│   ├── EditorProduto.jsx  formulário de novo produto / editar produto
│   ├── GerenciarCategorias.jsx  criar, renomear, ordenar e excluir categorias
│   ├── TelaAdmin.jsx      tela 05: vendas do dia, mais vendidos e apagar vendas
│   ├── PixelSprite.jsx    desenha a pixel art feita com texto
│   ├── CampoDinheiro.jsx  campo de preço estilo banco (os números entram pela direita)
│   └── ...                peças pequenas (Folha, Contador, CampoPreco...)
├── data/
│   ├── ambientes.js       as 3 áreas e o NOME DO BAR
│   ├── lugares.js         onde fica cada mesa no desenho (coordenadas)
│   ├── cardapio.js        cardápio real do bar e as 6 categorias
│   ├── almoco.js          almoço de cada dia da semana (placa e Prato do dia)
│   ├── pedido.js          como um produto vira um item do pedido
│   ├── mesas.js           mesas vazias e mesas de exemplo
│   ├── vendas.js          contas do dia, somas e ranking dos mais vendidos
│   └── sprites.js         pixel art dos produtos e dos clientes
├── hooks/
│   ├── useSalvo.js        igual ao useState, mas salva no navegador
│   └── useAgora.js        relógio que se atualiza sozinho
└── utils/                 funções de dinheiro, tempo, texto (busca), foto e id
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

## Bom saber

- Sem o banco ligado, os pedidos e as vendas ficam só no navegador do aparelho (localStorage).
  Com o banco ligado, o localStorage vira uma cópia rápida e o banco é quem manda.
  O app guarda as últimas 2000 contas fechadas no celular.
- O cardápio fica salvo na chave `pontocerto:cardapio-v2`. Na primeira vez,
  o app junta o cardápio de verdade com os produtos que você tinha criado
  (ou mudado) no cardápio de exemplo antigo.
  Para dois celulares verem as mesmas mesas, o próximo passo é um back-end
  (por exemplo Node + banco de dados) — ótimo exercício para virar full stack.
- As cenas em pixel art vieram do Figma. A 5ª mesa do salão
  (`mesa-extra.png`) foi copiada de outra mesa do próprio desenho, e o texto
  antigo da placa da calçada foi apagado para o app escrever o almoço do dia.
- Fontes: Pixelify Sans, Inter, Silkscreen e Jersey 10 (todas com licença livre OFL).
  No Pixelify Sans os números se confundem (3, 8, 6, 2...) e o C parece um O.
  Por isso os números vêm da Jersey 10 e o C vem da Silkscreen (ver o começo
  do `styles.css`). A placa de giz também usa a Jersey 10.
