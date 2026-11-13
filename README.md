# PokeTeam

Aplicativo mobile acadêmico para montar, organizar e consultar times de Pokémon. Esta entrega contém o **código-fonte do front-end**, desenvolvido com React Native, Expo e TypeScript. Não é um APK.

O projeto foi criado no ambiente de trabalho em nuvem conectado a esta conversa. Ele não foi copiado para uma pasta do seu computador; clone o repositório ou baixe e extraia o ZIP para executá-lo localmente.

## Funcionalidades

- Entrada demonstrativa com os campos de email e senha do protótipo. O botão Entrar aceita valores preenchidos e abre a página inicial; não verifica uma conta real.
- Página inicial com Times, Criar e Sair.
- Menu lateral com Perfil, Home, Times, Criar e Sair. Toque na Pokébola do cabeçalho para abrir o menu ou use o gesto lateral.
- Perfil e Meus times, com times fictícios iniciais e remoção individual pelo botão REMOVER.
- Catálogo rolável com Times Populares e Times Anti-Meta, reproduzindo os grupos de Pokémon do PDF.
- Montagem com seis posições: toque numa posição e depois em Pikachu, Golem ou Gengar para substituir seu integrante.
- Reordenação por gesto: segure um integrante por aproximadamente 250 ms e arraste até outra posição. As duas posições são trocadas.
- Alternativa com leitor de tela: as ações de acessibilidade de cada integrante permitem mover para a posição anterior ou seguinte.
- Salvar inclui uma cópia do time em Meus times e navega para essa página.
- Animação discreta de entrada com `Animated.View` e feedback de movimento durante o arraste. A animação de entrada respeita a preferência de movimento reduzido do sistema.
- Página Sobre e tratamento de rotas desconhecidas com `+not-found.tsx`.

Os dados ficam somente no estado React. Sair reinicia a sessão, os times e a montagem; reiniciar o aplicativo também perde as alterações. Os personagens, ícones e fontes são arquivos locais. Não há Firebase, autenticação real, banco de dados, chamadas de API, integração externa ou persistência. O campo Pesquisar é um `TextInput` demonstrativo: aceita texto, mas não pesquisa nem filtra a lista.

## Referência visual e decisões necessárias

A referência utilizada foi o PDF fornecido, **Login Page Wireframe Mobile UI Prototype.pdf**, com oito páginas e proporção equivalente a 414 × 896. O link do Canva redirecionou para uma tela de login, por isso o PDF serviu como referência acessível. Foram preservados a identidade visual, os recursos gráficos, as fontes Poppins e Open Sans, as cores, os agrupamentos e os controles existentes.

As páginas 5 e 6 do PDF representam duas posições de rolagem de um mesmo catálogo. Elas foram implementadas em uma única página, mantendo cabeçalho e barra inferior fixos.

O pedido exige uma página Sobre, mas o PDF não inclui seu desenho. Essa página reutiliza a marca, a tipografia e a paleta existentes. Ela é acessada tocando no texto **PokeTeam** no cabeçalho, na página inicial ou no menu lateral, sem acrescentar um item ao menu. Perfil continua levando à página com avatar e Meus times. A Pokébola central da barra inferior retorna à página inicial.

A interface usa áreas seguras, rolagem e ajuste para o teclado. As dimensões do protótipo são adaptadas à largura da tela, com limite para telas grandes.

## Páginas e navegação

| Rota | Página/estado |
| --- | --- |
| `/` | Login — Entrar / Criar |
| `/home` | Página inicial |
| `/meus-times` | Perfil e Meus times |
| `/times` | Times Populares e Times Anti-Meta |
| `/criar` | Montagem e organização do time |
| `/sobre` | Sobre o PokeTeam |
| Rota inexistente | Página 404, por `+not-found.tsx` |
| Menu lateral aberto | Estado do Drawer sobre a página atual |

Os três tipos de navegação fazem parte da arquitetura real do Expo Router:

- **Stack**, em `app/_layout.tsx`: controla login, área principal, Sobre e rotas desconhecidas. Sobre abre sobre a área atual e permite voltar.
- **Drawer**, em `app/(drawer)/_layout.tsx`: reúne a página inicial e a área de times, usando `expo-router/drawer`. Seu conteúdo personalizado usa os itens do protótipo.
- **Tabs**, em `app/(drawer)/(tabs)/_layout.tsx`: mantém catálogo, Meus times e montagem na área de times, usando `expo-router/js-tabs`. A barra personalizada exibe os controles previstos no PDF: Times montados, Pokébola central e Montar times. O catálogo é alcançado pelo botão Times da página inicial ou pelo menu lateral.

Os nomes entre parênteses organizam os navegadores e não aparecem nos endereços das páginas.

No SDK 58, o Expo Router inclui sua infraestrutura de navegação, inclusive o Drawer. O projeto não declara dependências diretas de React Navigation.

## Estrutura de pastas

```text
poketeam/
├── app/
│   ├── _layout.tsx                # Stack, fontes, safe areas e estado local
│   ├── index.tsx                  # Login
│   ├── sobre.tsx
│   ├── +not-found.tsx
│   └── (drawer)/
│       ├── _layout.tsx            # Drawer
│       ├── home.tsx
│       └── (tabs)/
│           ├── _layout.tsx        # Tabs
│           ├── times.tsx
│           ├── meus-times.tsx
│           └── criar.tsx
├── components/
│   ├── BrandHeader.tsx
│   ├── BottomNavigation.tsx
│   ├── DrawerContent.tsx
│   ├── TeamCard.tsx               # Card e posições reutilizáveis; gestos
│   └── Screen.tsx                 # Animated.View de entrada
├── constants/
│   └── theme.ts                   # Cores e nomes das fontes
├── data/
│   ├── pokemon.ts                 # Catálogo local e recursos gráficos
│   └── teams.ts                   # Times fictícios e funções de manipulação
├── hooks/
│   ├── useAppState.tsx            # Contexto/reducer em memória
│   └── useDesign.ts               # Escala e área disponível da tela
├── assets/
│   ├── fonts/                     # Fontes locais e licenças
│   └── images/                    # Logos, Pokémon, ícones e fundo
├── app.json
├── expo-env.d.ts                  # Gerado pelo Expo; não versionado
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

As funções de adicionar/remover times, substituir integrantes e trocar posições ficam em `data/teams.ts`. O contexto de `hooks/useAppState.tsx` conecta essas operações às telas. Esse é o ponto de integração para uma futura fonte de dados, sem introduzir o back-end nesta etapa.

## Bibliotecas

Versões registradas no `package-lock.json` desta entrega:

| Biblioteca | Versão | Uso |
| --- | --- | --- |
| Expo | 58.0.25 — SDK 58 | Ambiente de desenvolvimento e execução |
| React / React Native | 19.3.0 / 0.88.1 | Interface nativa e estado |
| TypeScript | 6.0.3 | Tipagem estática |
| Expo Router | 58.0.31 | Rotas Stack, Tabs e Drawer |
| React Native Gesture Handler | 3.3.0 | Arraste dos integrantes e suporte ao drawer |
| React Native Reanimated / Worklets | 4.7.1 / 0.13.0 | Dependências nativas da navegação lateral |
| React Native Safe Area Context | 5.11.1 | Áreas seguras |
| React Native Screens | 4.30.1 | Infraestrutura de navegação |
| Expo Font | 58.0.12 | Carregamento de fontes locais |
| Expo Splash Screen / Status Bar | 58.0.14 / 58.0.5 | Inicialização e barra de status |
| Expo Constants / Linking | 58.0.16 / 58.0.17 | Infraestrutura do Expo Router |
| React Native Web / React DOM | 0.21.4 / 19.3.0 | Prévia e validação no navegador |
| Expo Metro Runtime | 58.0.17 | Execução da prévia web |

A estilização usa exclusivamente `StyleSheet` e propriedades nativas. As animações da interface usam `Animated` do React Native; não há biblioteca adicional de estilos.

## Executar no Android

1. Instale **Node.js 22 LTS a partir de 22.13.0** ou **Node.js 24 LTS a partir de 24.3.0**, com npm. São faixas compatíveis com o requisito de engine do React Native 0.88.1 (`^22.13.0 || ^24.3.0 || >=26.0.0`).
2. Instale o Git e autentique-se no GitHub com uma conta que tenha acesso ao repositório privado. No terminal, clone o projeto e entre na pasta:

```bash
git clone https://github.com/Enzo-Sousa8/poketeam.git
cd poketeam
```

   Como alternativa, entre no [repositório no GitHub](https://github.com/Enzo-Sousa8/poketeam), autenticado com uma conta que tenha acesso, e use **Code > Download ZIP**. Extraia o arquivo e abra no terminal a pasta que contém `package.json`.

3. Instale as versões do arquivo de lock e inicie o Expo:

```bash
npm ci
npx expo start
```

4. Instale no Android uma versão do **Expo Go compatível com o SDK 58**. Conecte celular e computador à mesma rede e abra o QR code mostrado no terminal pelo Expo Go.
5. Na tela de login, use os dados demonstrativos já preenchidos ou preencha email e senha, depois toque em Entrar.

Para executar em um emulador, instale Android Studio, configure um dispositivo virtual, inicie o emulador e execute:

```bash
npm run android
```

O comando abre o projeto no Expo Go do emulador. Não é necessário configurar Firebase, credenciais ou variáveis de ambiente.

Para a prévia web opcional:

```bash
npm run web
```

### Se aparecer a tela “Expo Starter”

O PokeTeam usa as rotas de `app/`. O template do Expo usa `src/app/`, que tem prioridade na detecção automática do Router. Para evitar que arquivos de um template anterior substituam as telas do PokeTeam, o plugin `expo-router` está configurado com `root: "./app"` em `app.json`.

Pare o servidor com **Ctrl+C**. Dentro da pasta clonada do PokeTeam, atualize e reinicie:

```bash
git pull --ff-only
npm ci
npx expo start --clear --go
```

No terminal, a linha `Starting project at ...` deve indicar a pasta do PokeTeam. Abra o QR code atual no Expo Go ou pressione **W** para abrir a prévia web na porta desse servidor. A primeira tela deve mostrar **PokeTeam** e **Entrar / Criar**.

Não é necessário apagar uma pasta `src/` existente. Se o servidor estiver apontando para outro projeto, entre na pasta que contém o `package.json` com `"name": "poketeam"` e o `app.json` atualizado antes de iniciar.

### Gerar um APK localmente — opcional

A entrega é o projeto-fonte. Para gerar um aplicativo Android nativo, tenha Android Studio, Android SDK e o JDK compatível com o Gradle do projeto gerado; use o JDK fornecido pelo Android Studio conforme sua configuração. Em uma cópia local do projeto, execute:

```bash
npx expo prebuild --platform android
npx expo run:android --variant release
```

O primeiro comando gera a pasta nativa `android/`; o segundo compila e tenta instalar a variante release num dispositivo ou emulador conectado. O APK costuma ser gerado em `android/app/build/outputs/apk/release/app-release.apk`. Essa compilação local exige o ambiente Android configurado e não foi incluída como APK nesta entrega. Para distribuição em loja, a assinatura e a publicação devem ser configuradas separadamente.

## Validação

Verificações concluídas no ambiente em nuvem:

- `npm run typecheck`: aprovado, sem erros de TypeScript.
- `npx expo install --check`: dependências compatíveis com o SDK instalado.
- `npx expo-doctor`: 20 verificações aprovadas. No ambiente em nuvem, foi usado `NODE_USE_ENV_PROXY=1` para respeitar o proxy de rede configurado.
- `npm run export:android`: bundle Android de produção e recursos exportados com sucesso.

- `npm run export:web`: aprovado.
- Prévia Expo no Chromium: entrada, drawer, abas, seleção/substituição de Pokémon, pesquisa sem filtro, salvar, remover, Sobre, voltar, sair e página 404 aprovados, sem erros de execução.
- Arraste entre posições validado em 414 × 896; montagem, botão Salvar e navegação inferior também verificados em 320 × 640.

Não foi realizada execução em aparelho Android físico ou emulador: este ambiente não dispõe de `adb` ou emulador Android. A exportação Android confirma a geração do bundle, mas não substitui essa validação.

Comandos para repetir as verificações e gerar os pacotes:

```bash
npm run typecheck
npx expo install --check
npx expo-doctor
npm run export:android
npm run export:web
```

`export:android` gera o bundle JavaScript e os recursos Android; não gera um APK nem substitui a verificação em aparelho.

Checklist manual para revisão no Android:

- Entrar, abrir Times e rolar até Times Anti-Meta.
- Abrir e fechar o menu lateral pela Pokébola e pelo gesto lateral; conferir todos os itens.
- Abrir Criar, selecionar cada posição e substituir um Pokémon pelas opções existentes.
- Digitar no campo Pesquisar e confirmar que a lista permanece sem filtro.
- Segurar e arrastar um integrante até outra posição; conferir a troca.
- Com leitor de tela, usar as ações de mover para a posição anterior/seguinte.
- Salvar e conferir o novo time em Meus times; remover somente o time desejado.
- Conferir as duas abas, o retorno à página inicial pela Pokébola central e o acesso a Sobre pelo nome PokeTeam.
- Abrir uma rota inexistente e retornar pela página 404.
- Conferir teclado, rolagem, barras do sistema e preferência de movimento reduzido.
- Sair, entrar novamente e confirmar que os dados demonstrativos iniciais foram restaurados.

## Recursos e atribuição

O fundo em gradiente, os três logos, os Pokémon presentes no PDF, os ícones de grupo, lápis e perfil, a Pokébola da barra inferior e a ilustração 404 foram extraídos do PDF fornecido. Apenas recursos gráficos individuais foram extraídos; as telas são componentes React Native, com textos, campos, navegação e interação próprios.

O protótipo cita Gengar na lista de seleção, mas não inclui sua imagem. A arte complementar foi obtida como arquivo estático do repositório público [PokeAPI/sprites](https://github.com/PokeAPI/sprites/blob/master/sprites/pokemon/other/official-artwork/94.png) e incluída localmente. O aplicativo não consulta esse repositório ou uma API durante o uso.

Poppins Regular, SemiBold e Bold e Open Sans Bold vieram do repositório oficial [Google Fonts](https://github.com/google/fonts). A versão Bold de Open Sans é uma instância estática de peso 700 da fonte variável original. As licenças SIL Open Font License estão em `assets/fonts/OFL-Poppins.txt` e `assets/fonts/OFL-OpenSans.txt`.

Pokémon e as ilustrações dos personagens pertencem aos respectivos titulares. Os recursos reproduzem o material entregue pelo usuário para o trabalho acadêmico.
