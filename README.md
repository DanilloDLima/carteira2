# Carteira Danillo — Deploy no Vercel

Projeto React + Vite + Tailwind CSS pronto para publicar na Vercel.

## Como subir na Vercel (sem complicação)
1. Suba esta pasta para um repositório no GitHub (`git init`, `git add .`, `git commit`, `git push`).
2. Entre na Vercel -> **Add New Project** -> importe o repositório.
3. Deixe **Framework Preset: Vite**, **Build Command: `npm run build`**, **Output Directory: `dist`**.
4. Clique em **Deploy**.

## Atualização dos dados da CVM / Cotações
- Como a Vercel hospeda o front-end estático, rode o script em `motor_python/atualizar_tudo.py` no seu PC (ou GitHub Actions) para gerar `public/dados_mercado.json`, ou importe o JSON diretamente na aba de Backup/Config do app.
