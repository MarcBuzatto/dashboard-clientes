# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/41f9beb4-05ba-4f2b-9496-cb241edd1ed6

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/41f9beb4-05ba-4f2b-9496-cb241edd1ed6) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
<<<<<<< HEAD
=======
- Firebase (Auth, Firestore, Analytics)
- Firebase (Auth, Firestore, Analytics)

## Firebase Setup

Crie o arquivo `.env` (ou atualize) com as chaves:

```env
VITE_FIREBASE_API_KEY=AIzaSyC_8-KVt38gaJD5cP-zEjAkZES8hOMVMyM
VITE_FIREBASE_AUTH_DOMAIN=dashboard-clientes-543a8.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=dashboard-clientes-543a8
VITE_FIREBASE_STORAGE_BUCKET=dashboard-clientes-543a8.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=1040042239260
VITE_FIREBASE_APP_ID=1:1040042239260:web:040b5a94f230c2c54f86d9
VITE_FIREBASE_MEASUREMENT_ID=G-CZSY5Q4D06
```

Instale dependências:

```sh
npm install
```

Rodar em dev:

```sh
npm run dev
```

Build produção:

```sh
npm run build
```

## Deploy na Vercel

1. Crie o repositório no GitHub (já configurado como `origin`).
2. Faça push da branch `main`.
3. Acesse o dashboard da Vercel e clique em "Add New... > Project".
4. Importar o repositório `dashboard-clientes`.
5. Em "Framework Preset" escolha `Other` ou deixe autodetect (Vite).
6. Configure as variáveis de ambiente (aba Environment Variables) copiando do `.env`:
	- `VITE_FIREBASE_API_KEY`
	- `VITE_FIREBASE_AUTH_DOMAIN`
	- `VITE_FIREBASE_PROJECT_ID`
	- `VITE_FIREBASE_STORAGE_BUCKET`
	- `VITE_FIREBASE_MESSAGING_SENDER_ID`
	- `VITE_FIREBASE_APP_ID`
	- `VITE_FIREBASE_MEASUREMENT_ID`
7. Confirme Build Command: `npm run build` e Output Directory: `dist`.
8. Deploy.

### Reescrita de Rotas SPA
O arquivo `vercel.json` adiciona uma rota de fallback para `index.html` garantindo funcionamento do React Router.

### Deploy via CLI
```sh
npm i -g vercel
vercel login
vercel link
vercel env add VITE_FIREBASE_API_KEY production
# (repita para cada variável)
vercel --prod
```

## Notas de Migração
Supabase removido e substituído por Firebase (Firestore). Hooks principais reescritos. Ajuste de queries pode ser necessário para grandes volumes (otimização futura: índices e queries compostas).

## Migração de Supabase

O projeto foi migrado de Supabase para Firebase. Os hooks (`useClients`, `useProjects`, `useInstallments`, `useDashboardStats`) agora utilizam Firestore. A pasta antiga de Supabase está deprecada e pode ser removida totalmente se desejado.
>>>>>>> 7197942 (feat: migrate Supabase to Firebase and add Vercel config)

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/41f9beb4-05ba-4f2b-9496-cb241edd1ed6) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
