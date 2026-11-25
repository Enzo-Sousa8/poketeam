# PokeTeam

Aplicativo acadêmico para montar, organizar e consultar times de Pokémon, com **front-end Expo / React Native / TypeScript** e **API Node.js / Express / SQLite**. Esta entrega é o código-fonte; não inclui APK nem hospedagem do servidor.

## Funcionalidades

- Cadastro e login com email e senha, sem contas ou credenciais demonstrativas pré-cadastradas.
- Sessão restaurada ao reabrir o app: token no SecureStore no Android/iOS e em `localStorage` na prévia web.
- Cada conta começa sem times. Crie, nomeie, edite, duplique e exclua times com confirmação. As operações atualizam o SQLite; sair ou fechar o app preserva os times salvos.
- Montagem com seis posições, substituição de Pokémon e troca de posições por arraste. Botões Anterior/Próxima e ações de acessibilidade também permitem mover integrantes.
- Pesquisa pela API entre os nove Pokémon com imagens incluídas no projeto.
- Catálogo de Times Populares e Anti-Meta servido pela API. São exemplos curados do protótipo, não um ranking calculado de partidas reais.
- Menu lateral com gesto da borda esquerda, botão de abrir/fechar, indicação da página atual e saída da conta. No Android/iOS usa o drawer nativo; na web há um complemento para toque e mouse.
- Perfil com nome editável, mostrar/ocultar senha no login, três abas funcionais, página Sobre e tratamento de rotas desconhecidas.
- Visual adaptado a telas pequenas, com controles de toque, busca nos times e no catálogo, estados de carregamento, erro, nova tentativa e lista vazia.

Os nove Pokémon disponíveis são Landorus, Incineroar, Tornadus, Machamp, Buzzwole, Rillaboom, Pikachu, Golem e Gengar. As imagens e fontes são locais. O projeto não consulta a PokéAPI durante o uso.

## Requisitos

- **Node.js 22 LTS a partir de 22.13.0 ou Node.js 24 LTS a partir de 24.3.0**, com npm. Essas versões atendem ao React Native 0.88.1 e ao módulo nativo `node:sqlite` usado pelo servidor.
- Git e acesso ao repositório privado no GitHub.
- Para celular: Expo Go compatível com o SDK 58, com celular e computador na mesma rede Wi-Fi.

O SQLite faz parte do Node.js; não é necessário instalar um servidor de banco de dados, Firebase ou um serviço externo. Algumas versões do Node exibem um aviso de recurso experimental para `node:sqlite`.

## Instalar e configurar

Esta implementação está na branch **`feat/backend-api`**, no pull request #1. Se baixou o ZIP, extraia e abra no terminal a pasta que contém `package.json`; pule a clonagem e execute as duas instalações. Clone essa branch e instale as dependências do app e da API:

```bash
git clone --branch feat/backend-api https://github.com/Enzo-Sousa8/poketeam.git
cd poketeam
npm ci
npm run server:install
```

Se já clonou a versão anterior, mude para a branch correta antes de instalar:

```bash
git fetch origin
git switch feat/backend-api
git pull --ff-only
npm ci
npm run server:install
```

Copie os arquivos de exemplo:

```bash
cp .env.example .env
cp server/.env.example server/.env
```

No Windows, também é possível fazer as cópias pelo Explorador de Arquivos. No PowerShell, use `Copy-Item .env.example .env` e `Copy-Item server/.env.example server/.env`.

### Endereço da API no app

No arquivo `.env` da raiz, configure o endereço que o dispositivo consegue acessar, incluindo `/api`:

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api
```

Substitua `192.168.1.10` pelo IPv4 do computador que executa a API. Esse endereço é apenas um exemplo.

| Onde o app está rodando | URL da API |
| --- | --- |
| Celular físico / Expo Go | `http://IP_DO_COMPUTADOR:3000/api` |
| Emulador Android do Android Studio | `http://10.0.2.2:3000/api` |
| Navegador no mesmo computador da API | `http://localhost:3000/api` |
| Simulador iOS no mesmo Mac da API | `http://localhost:3000/api` |

Sem a variável, o cliente tenta usar o IP do servidor Expo na rede local e a porta 3000; na web usa o host da página. Se essa informação não estiver disponível, usa `10.0.2.2` no Android e `localhost` nas demais plataformas. O modelo `.env.example` deixa a variável comentada para permitir essa detecção. Em outra rede, com túnel ou com API hospedada, defina `EXPO_PUBLIC_API_URL` explicitamente; `localhost` no celular aponta para o próprio aparelho.

As variáveis `EXPO_PUBLIC_*` são incluídas no app e não são secretas. Nunca coloque senhas, tokens ou credenciais de banco nelas. Reinicie o Expo após alterar `.env`.

### Configuração da API

O arquivo `server/.env` permite configurar:

| Variável | Padrão | Uso |
| --- | --- | --- |
| `PORT` | `3000` | Porta HTTP da API |
| `HOST` | `0.0.0.0` | Interface em que o servidor aceita conexões |
| `DATABASE_PATH` | `server/data/poketeam.sqlite` | Arquivo SQLite; caminhos relativos são resolvidos a partir de `server/` |
| `CORS_ORIGINS` | `http://localhost:8081,http://127.0.0.1:8081,http://localhost:19006` | Origens web permitidas, separadas por vírgula |

Para abrir a prévia web por um endereço da rede, acrescente sua origem exata a `CORS_ORIGINS`, por exemplo `http://192.168.1.10:8081`. Se o Expo escolher outra porta, ajuste a origem. O cliente nativo do Expo Go não depende de CORS.

O servidor cria o banco e as tabelas na primeira execução. Bancos da versão anterior são atualizados automaticamente para o schema V2, preservando usuários, sessões e times e atribuindo nomes padrão. O arquivo SQLite e os arquivos `.env` ficam fora do Git. Os arquivos `.env.example` são apenas modelos, sem segredos.

## Executar

Mantenha dois terminais abertos na raiz do projeto.

**Terminal 1 — API:**

```bash
npm run server
```

Para reiniciar automaticamente após mudanças no servidor:

```bash
npm run server:dev
```

**Terminal 2 — Expo:**

```bash
npx expo start
```

Abra o QR code no Expo Go. Na tela inicial, escolha **Criar conta**, informe seu email e uma senha válida e, depois, monte e salve seu primeiro time. Para entrar novamente, use a mesma conta.

Para executar no emulador Android ou abrir a prévia web, use respectivamente:

```bash
npm run android
npm run web
```

Confira a saúde da API abrindo `http://localhost:3000/api/health` no computador do servidor. A resposta deve ser `{"status":"ok"}`.

### Problemas de conexão

- **O celular não acessa a API:** confira o IPv4 em `.env`, a conexão na mesma rede, o servidor em execução e a liberação da porta 3000 no firewall. Tente abrir `http://IP_DO_COMPUTADOR:3000/api/health` no navegador do celular.
- **O Expo funciona com túnel, mas a API não:** o túnel do Expo disponibiliza o bundle do app, não a porta da API. O aparelho ainda precisa alcançar o endereço de `EXPO_PUBLIC_API_URL`.
- **Erro de CORS na web:** inclua em `CORS_ORIGINS` a origem do navegador, com protocolo e porta, e reinicie a API.
- **Aparece “Expo Starter”:** execute os comandos na pasta cujo `package.json` tem `"name": "poketeam"` e reinicie com `npx expo start --clear --go`. O plugin Expo Router está configurado para usar `app/`.

## API

Base local: `http://localhost:3000/api`. As rotas protegidas exigem `Authorization: Bearer TOKEN`, usando o token retornado no cadastro ou login. Corpos e respostas usam JSON; operações com resposta `204` não retornam corpo.

| Método e rota | Autenticação | Comportamento |
| --- | --- | --- |
| `GET /health` | Pública | Verifica disponibilidade |
| `POST /auth/register` | Pública | Cadastra `{ "email": "...", "password": "..." }` e inicia sessão |
| `POST /auth/login` | Pública | Verifica credenciais e inicia sessão |
| `GET /auth/me` | Bearer | Retorna o usuário da sessão |
| `PATCH /auth/me` | Bearer | Atualiza `{ "displayName": "..." }`, de 2 a 40 caracteres |
| `POST /auth/logout` | Bearer | Revoga a sessão atual; retorna `204` |
| `GET /teams` | Bearer | Lista os times do usuário |
| `POST /teams` | Bearer | Salva um time; retorna `201` |
| `GET /teams/:id` | Bearer | Consulta um time do usuário |
| `PUT /teams/:id` | Bearer | Atualiza integrantes e nome de um time do usuário |
| `DELETE /teams/:id` | Bearer | Remove um time do usuário; retorna `204` |
| `GET /pokemon?q=pika` | Pública | Pesquisa Pokémon por nome ou ID; sem busca, lista o catálogo |
| `GET /catalogue` | Pública | Retorna os grupos `popular` e `antiMeta` |

Cadastro e login retornam `{ "token": "...", "user": { "id": "...", "email": "...", "displayName": "Treinador" }, "expiresAt": "..." }`. Os emails são normalizados antes de salvar. O cadastro exige senha de 8 a 128 caracteres, com limite de 512 bytes, validada no servidor. O app nunca armazena a senha.

Para criar ou atualizar um time, envie exatamente seis IDs válidos, na ordem desejada:

```json
{
  "name": "Minha equipe",
  "members": ["landorus", "incineroar", "tornadus", "machamp", "buzzwole", "rillaboom"]
}
```

A resposta de criação, consulta ou atualização é `{ "team": { "id": "...", "name": "Minha equipe", "members": [...] } }`; a listagem retorna `{ "teams": [...] }`. O nome tem de 1 a 60 caracteres após remover espaços nas pontas. No POST, omitir o nome usa "Meu time"; no PUT, omitir conserva o nome anterior. A API valida os integrantes e impede acessar, editar ou excluir times de outra conta. Repetições de Pokémon são aceitas para manter os exemplos do protótipo.

Erros seguem `{ "error": { "code": "...", "message": "..." } }`, com status HTTP correspondente, como `400`, `401`, `404`, `409` ou `429`. O servidor limita tentativas de autenticação e o tamanho dos corpos recebidos.

## Persistência e autenticação

As senhas são protegidas com `scrypt` e salt individual. Sessões usam tokens aleatórios, expiram em sete dias e têm apenas seu hash armazenado no banco. Sair solicita a revogação da sessão no servidor e remove o token do dispositivo. Ao expirar a sessão, é necessário entrar novamente.

Os times pertencem ao usuário e ficam no SQLite mesmo depois de sair, reiniciar o app ou reiniciar a API. Não apague o banco para atualizar o código. Para mudar de computador ou fazer backup, preserve o arquivo do banco e use um procedimento de backup consistente do SQLite; copiar um banco aberto pode omitir transações em arquivos auxiliares.

Na web, o token fica no `localStorage`; no Android/iOS, fica no SecureStore do sistema. O rascunho de montagem é estado local: só o botão **Salvar** persiste o time na API.

A implementação cobre o fluxo acadêmico de cadastro, login e times. Verificação de email, recuperação de senha, administração e integração com partidas não estão incluídas.

## Estrutura

```text
poketeam/
├── app/                  # Telas e navegação Stack / Drawer / Tabs
├── components/           # Componentes visuais e gestos dos integrantes
├── hooks/                # Estado do app e integração das operações com a API
├── services/             # Cliente HTTP e armazenamento da sessão
├── data/                 # Tipos, imagens dos Pokémon e manipulação do rascunho
├── assets/               # Fontes e imagens locais
├── server/
│   ├── src/              # API, autenticação e acesso ao SQLite
│   ├── test/             # Testes de integração
│   ├── data/             # Banco criado em execução; não versionado
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── .env.example
├── app.json
├── package.json
└── package-lock.json
```

| Rota do app | Página |
| --- | --- |
| `/` | Login e cadastro |
| `/home` | Página inicial |
| `/meus-times` | Coleção, edição, duplicação e exclusão de times |
| `/perfil` | Perfil e edição do nome de exibição |
| `/times` | Catálogo de times |
| `/criar` | Montagem de um time |
| `/sobre` | Sobre o PokeTeam |

O botão de menu no cabeçalho e o gesto da borda esquerda abrem o menu lateral. Feche arrastando para a esquerda, tocando fora ou usando o botão Fechar. Na web, Escape também fecha. O avatar abre Perfil, o nome PokeTeam abre Sobre e as abas levam a Times, Meus times e Criar. Os grupos entre parênteses nas pastas de `app/` organizam os navegadores e não aparecem nas URLs.

## Verificar o projeto

Com as dependências instaladas, execute na raiz:

```bash
npm run test:server
npm run typecheck
npx expo install --check
npm run export:android
npm run export:web
```

Os 17 testes da API verificam autenticação, autorização, validação, nomes de times, perfil, persistência e migração de bancos V1. A exportação Android gera o bundle JavaScript e recursos, não um APK. A validação em aparelho físico ou emulador deve incluir: cadastrar, mostrar/ocultar senha, abrir/fechar a sidebar pelo dedo, navegar por todos os itens, editar perfil, pesquisar Pokémon, montar e salvar, editar e duplicar, cancelar/confirmar exclusão, copiar um catálogo para o editor, fechar e reabrir o app e verificar o isolamento entre duas contas.

Para gerar um APK localmente, configure Android Studio, Android SDK e JDK compatível e execute `npx expo prebuild --platform android`, seguido de `npx expo run:android --variant release`. Assinatura e publicação em loja exigem configuração própria.

## Hospedagem

A API precisa permanecer em execução para o aplicativo acessar suas contas e times. O código não publica o servidor automaticamente. Para disponibilizá-lo fora da rede local, use uma hospedagem Node com disco persistente, HTTPS e uma instância da aplicação usando o arquivo SQLite. Configure as origens web permitidas, backups do banco e `EXPO_PUBLIC_API_URL` com o endereço HTTPS da API antes de gerar o app distribuído. Não exponha o banco nem os arquivos `.env` como arquivos públicos.

## Recursos e atribuição

A identidade visual original veio do PDF **Login Page Wireframe Mobile UI Prototype.pdf**, usado como referência do protótipo. A interface foi redesenhada com novos componentes de navegação, formulários e cards, mantendo a marca e as ilustrações. Fundo, logos, Pokémon presentes no PDF, ícones e ilustração 404 foram extraídos como recursos individuais; as telas são componentes React Native.

A imagem complementar de Gengar veio do repositório público [PokeAPI/sprites](https://github.com/PokeAPI/sprites/blob/master/sprites/pokemon/other/official-artwork/94.png) e está incluída localmente. Poppins e Open Sans vieram do [Google Fonts](https://github.com/google/fonts); as licenças SIL Open Font License estão em `assets/fonts/`.

Pokémon e as ilustrações dos personagens pertencem aos respectivos titulares. Os recursos reproduzem o material fornecido para o trabalho acadêmico.
