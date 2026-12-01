# Site de franquias VOLL Pilates Studios: guia de implementação no WordPress

Domínio: https://franquiadepilates.com.br/
Versão aprovada: 01/12/2026
Prévia navegável: https://claude.ai/artifact/BHQfWU9eeqnFRTCyC8SmkK

Este pacote substitui a página atual. Textos, números e cálculos já foram revisados e aprovados pelo Marketing. **Não alterar textos, números ou o cálculo do simulador sem aprovação.**

---

## 1. Conteúdo do pacote

| Arquivo | O que é |
|---|---|
| `index.html` | Página completa: HTML, CSS (2 blocos `<style>`) e JS (2 blocos `<script>`), sem dependências externas além do Google Fonts |
| `images/` | 51 imagens em WebP, já otimizadas. Fotos com sufixo `-800` são as versões para celular |
| `LEIA-ME-implementacao-wordpress.md` | Este guia |

A página usa caminhos relativos (`images/...`). Ao subir no WordPress, mantenha a mesma estrutura de pastas ou faça localizar e substituir de `images/` pela URL da pasta de uploads.

## 2. Como montar

Recomendado: página em branco (template sem header e footer do tema, ex.: "Canvas" ou "Blank") e o conteúdo do `<body>` num bloco HTML personalizado, com os blocos `<style>` no head (via plugin de código ou no próprio bloco).

Alternativa: Elementor com um widget HTML por seção. Neste caso, o CSS vai em CSS personalizado da página e o JS no rodapé da página, e os IDs das seções precisam ser mantidos.

Checklist técnico:
- **Fontes:** Arimo (400, 700) para títulos e Montserrat (400 a 700) para textos, via Google Fonts (já no head). Se o tema carrega outras fontes, desativar nesta página.
- **Favicon:** o HTML aponta para `images/favicon_logo-vollstudios.png`, que não está no pacote. Usar o favicon do site atual.
- **Desativar no tema/plugins nesta página:** lazy load que reescreve `<img>` (as imagens já têm `loading="lazy"`), minificação que quebre os scripts inline e qualquer popup global.
- **Âncoras usadas pelo menu e pelos botões:** `#hero`, `#authority`, `#market`, `#diferenciais`, `#calculadora`, `#faq`, `#formulario-franquia`. Não renomear.

## 3. Identidade visual (tokens já no CSS)

| Token | Cor | Uso |
|---|---|---|
| `--verde` | #329980 | Cor principal, botões, números |
| `--menta` | #a2d4bf | Apoio, bordas, detalhes |
| `--menta-bg` / `--menta-soft` | #d0e9df / #ecf6f2 | Fundos claros |
| `--paper` / `--areia` | #fff6e3 / #faeedb | Fundos creme |
| `--terracota` | #be8f7b | Detalhes e erro de formulário |
| `--ink` | #4c3329 | Texto |

Largura máxima do conteúdo: 1200px. Responsivo já resolvido no CSS (testado em 390px e 1300px, sem rolagem horizontal).

## 4. Ordem das seções

| # | ID | Seção |
|---|---|---|
| 1 | `hero` | Topo: "Abra seu próprio Studio de Pilates com o respaldo do maior ecossistema de Pilates da América do Sul" + selo "+240 unidades na rede" |
| 2 | `authority` | Grupo VOLL: 17 anos e números do ecossistema |
| 3 | `market` | Mercado (3 cartões: 13,5%, R$ 273 bi, US$ 9 tri, com fontes) |
| 4 | `diferenciais` | Para quem é: Sócio Operador e Sócio Investidor |
| 5 | `comparativo` | Estrutura de implantação (5 itens) |
| 6 | `modelo` | Suporte contínuo: Gestão, Comercial, Marketing e Tecnologia (CLARA) |
| 7 | `receitas` | Fontes de receita + **simulador** (`#calculadora`) |
| 8 | `jornada` | O negócio em números: payback 10 a 18 meses, breakeven 2 a 6 meses, 40 m² |
| 9 | `etapas` | Jornada do franqueado (linha do tempo, 9 etapas) |
| 10 | `testimonials` | Depoimentos (4 franqueados, carrossel) |
| 11 | `galeria` | Fotos das unidades (mosaico + visualizador ampliado) |
| 12 | `badges-section` | Faixa de autoridade: ABF, 17 anos, +115 cidades, +240 unidades |
| 13 | `cta` | **Formulário de franquias** (`#formulario-franquia`) |
| 14 | `faq` | Perguntas frequentes (8) |
| — | `lf` | Formulário flutuante de WhatsApp (canto da tela) |

## 5. O que o time de Web precisa fazer (obrigatório antes de publicar)

### 5.1 Formulário principal (bloqueador)
Na seção `#cta`, dentro de `#formulario-franquia`, há um bloco provisório com o texto "Formulário do Portal VOLL". **Substituir pelo formulário de franquias do Portal VOLL**, o mesmo que está no site atual. Todos os botões da página apontam para essa âncora.
- Testar envio real até o CRM.
- Manter a captura das UTMs da URL no envio.

### 5.2 Formulário flutuante de WhatsApp (bloqueador)
Hoje ele valida nome, WhatsApp, e-mail e consentimento LGPD e abre o WhatsApp com a mensagem preenchida, **mas não grava o lead em nenhum sistema**. No script, procurar o comentário `/* WEB: antes de abrir o WhatsApp, enviar n, w e m para o mesmo CRM...` e incluir ali o envio para o CRM (mesmo destino do formulário principal), com origem `formulario_flutuante_whatsapp` e as UTMs.
- O checkbox de consentimento (`#lf-ok`) é obrigatório e precisa ir junto como registro de consentimento.
- Número do WhatsApp em todos os links: **+55 19 98937-3873** (`WA_NUM` no script). Confirmar com Expansão antes de publicar.

### 5.3 Pixel da Meta e GTM
A página dispara eventos, mas **não instala** Pixel nem GTM. O tema precisa carregar os dois nesta página.

| Momento | Evento |
|---|---|
| Envio do formulário flutuante | `dataLayer.push({event:'lead_whatsapp_flutuante', lead_origem:'formulario_flutuante'})` e `fbq('track','Contact')` |
| Envio do formulário principal | Configurar `Lead` (Pixel) e evento de conversão no GTM, como no site atual |

Importante: o evento `Lead` da Meta deve ficar **apenas** no formulário principal, que é o lead que vai ao CRM. O flutuante usa `Contact` de propósito.

## 6. Simulador de retorno (não alterar)

Regra já implementada no script (`/* ── SIMULADOR DE RETORNO ── */`):
- Receita = (alunos ativos − alunos de plataforma) × mensalidade + alunos de plataforma × R$ 19,90 × 8 aulas
- Resultado líquido = 30% da receita
- Retorno = investimento (R$ 80.000) ÷ resultado + 2 meses de maturação, limitado entre 10 e 18 meses
- Faixas: alunos 60 a 180 (padrão 100), mensalidade R$ 299 a R$ 394 (padrão R$ 299), plataformas 0 a 30 (padrão 0)

Teste de aceite: 150 alunos, 30 de plataforma, R$ 300 → receita **R$ 40.776**, resultado **R$ 12.233**, retorno **10 meses**. Padrão ao abrir a página: R$ 29.900, R$ 8.970, 11 meses.

## 7. SEO

- `<title>`: Franquia de Pilates | VOLL Pilates Studios
- Meta description, Open Graph e canonical já estão no head. Revisar se o plugin de SEO (Yoast/Rank Math) não sobrescreve com outro texto.
- Uma única H1 e H2 por seção, já correto.
- Manter a tag `google-site-verification` que já está no head.
- Manter o domínio e a URL atuais (sem redirecionamento novo).

## 8. Links externos

- Portal do Franqueado: https://portal.grupovoll.com.br/
- Instagram: https://www.instagram.com/vollpilatesstudios/
- YouTube: https://www.youtube.com/@CanalVOLLTV
- WhatsApp: https://wa.me/5519989373873

## 9. Teste final antes de publicar

- [ ] Formulário principal envia e o lead chega ao CRM com UTMs
- [ ] Formulário flutuante grava no CRM e abre o WhatsApp
- [ ] Pixel e GTM disparando (testar com Meta Pixel Helper e Tag Assistant)
- [ ] Simulador bate com o teste de aceite do item 6
- [ ] Todas as 20 fotos da galeria, os 4 depoimentos e os logos carregam
- [ ] Menu e botões levam às âncoras certas
- [ ] FAQ abre e fecha; carrossel de depoimentos e visualizador da galeria funcionam
- [ ] Celular (iPhone e Android) e desktop sem rolagem horizontal
- [ ] PageSpeed mobile acima de 70
- [ ] Favicon do site atual aplicado

## 10. Pendências do Marketing (não bloqueiam a montagem)

Estes itens estão na página e serão confirmados pela Expansão. Se algum mudar, o Marketing envia o texto novo:
- Comissões de revenda de cursos (10% presencial e 20% online)
- CLARA, inteligência artificial VOLL, disponível para todas as unidades
- Prancha de Molas no kit de equipamentos
- Números do Grupo: 105 mil instrutores formados, 130 mil profissionais online, 20 mil congressistas
- Faixas do simulador
- Autorização de uso de nome e imagem dos 4 depoentes
