# Recursos e publicação na Hostinger

- Use apenas letras ASCII, números, hífen, sublinhado e ponto nos nomes de imagens, recursos e suas pastas. Prefira minúsculas, como `pilar_1.png`. Evite espaços, acentos, apóstrofos e outros caracteres especiais.
- Verifique o resultado da build. Além de `index.html`, o deploy aceita apenas arquivos não vazios diretamente em `assets/` ou `images/`, com nomes que correspondam a `[A-Za-z0-9_.-]+` e extensões permitidas por `scripts/hostinger.py`.
- Para recursos como a sirene em MP3, use a importação `?inline` do Vite. Não coloque formatos incompatíveis em `public/`, não disfarce extensões e não flexibilize o validador ou o `.htaccess`.
- Ao renomear, atualize as referências e regenere `static/site` com `npm run build:streamlit`. Execute `npm run lint`, `npm run build` e `python3 scripts/hostinger.py validate dist`. Repita a build e a validação com a base versionada e o mesmo identificador de release, conforme `.github/workflows/site.yml`.
