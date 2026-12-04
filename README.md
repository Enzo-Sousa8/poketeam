# PokeTeam — Firebase
Aplicativo acadêmico Expo / React Native com Authentication (e-mail e senha, sessão em memória) e Cloud Firestore.
## Executar
Node conforme package.json. Execute npm ci, npm run typecheck, npm test, npx expo-doctor e npx expo start --clear. Não precisa de servidor local.
## Firebase
No projeto poketeam-46c90, ative Authentication por e-mail/senha e crie o Firestore Standard. Publique o arquivo firestore.rules pela aba Regras do console ou com npx firebase-tools deploy --only firestore:rules --project poketeam-46c90.
O catálogo pokemon usa documentos com ID decimal (25, não 025); times pessoais ficam em users/{uid}/teams/{id}; times editoriais em featuredTeams/{id}. Senhas são gerenciadas pelo Auth, não pelo Firestore.
## Popular o banco
Instale dependências administrativas separadas: npm install --prefix scripts.
Use credenciais administrativas locais (por exemplo, gcloud auth application-default login com uma conta autorizada, ou GOOGLE_APPLICATION_CREDENTIALS apontando para uma chave mantida fora do repositório). Nunca envie a chave ao GitHub ou ao aplicativo.
Execute node scripts/seed.mjs a partir da raiz. O script grava os 151 Pokémon, sem apagar times pessoais. Para os times editoriais, preencha scripts/featuredTeams.json com objetos como {"id":"popular-1","category":"popular","pokemonIds":[25,6,94]} ou category "antiMeta". O arquivo contém os sete times RBY OU definidos para o projeto.
## Imagens
Coloque os PNGs em assets/pokemon/1.png até assets/pokemon/151.png (também aceita 001.png, 002.png etc. e extensão PNG maiúscula); execute npm run images:map e versione os arquivos e data/pokemonImages.ts. Até lá quatro sprites legados são usados, os demais têm ícone provisório.
## Testes
npm test valida regras de montagem em Node; npm run typecheck verifica TypeScript. Teste em Android: cadastrar, entrar, sair, fechar e reabrir, pesquisar, criar time de 1 e 6, rejeitar repetidos, editar substituindo sem mudar tamanho, excluir, verificar isolamento entre duas contas e visualizar catálogo. Teste rules no emulador antes da entrega. O Firestore deve estar populado para o catálogo aparecer.
## APK
npx eas-cli build --platform android --profile preview (requer conta Expo e configuração EAS). Teste o APK em Android.

## Protótipo visual
Telas baseadas nos oito PNGs de referência, proporção de 414 pontos. No login, toque no título Entrar ou Criar para escolher o modo; o botão permanece Entrar. O menu lateral abre por gesto. O perfil é Meus times; toque no card para editar. Na montagem, os Pokémon preenchem as posições em ordem. Dois toques liberam uma posição, priorizada na próxima escolha. Durante a edição, não é possível alterar a quantidade de membros. A barra inferior tem dois atalhos e a pokébola central volta para a Home. A tela Sobre abre ao tocar na marca.

## Entrega Android
Após atualizar a branch, execute npm ci, npm test e npm run typecheck. Importe os sete times com node scripts/seed.mjs usando as credenciais administrativas locais já configuradas. Para gerar um APK autônomo, execute npx eas-cli@latest login e npx eas-cli@latest build --platform android --profile preview. Nunca envie a credencial administrativa para o serviço de build.
