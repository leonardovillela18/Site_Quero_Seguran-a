# Quero Segurança — publicação no Streamlit

Para desenvolvimento local, migração e publicação na Hostinger, consulte [docs/DEPLOY.md](docs/DEPLOY.md).

O site continua sendo desenvolvido em React e Vite. O arquivo `_app.py` carrega no Streamlit a versão compilada em `static/site`, que deve ser enviada ao GitHub junto com os demais arquivos do projeto.

## Publicar

1. Envie este projeto completo para um repositório no GitHub, incluindo `_app.py`, `requirements.txt`, `.streamlit/config.toml`, `static/site` e `public/images/logo_fundo.png`.
2. No [Streamlit Community Cloud](https://share.streamlit.io/), crie um aplicativo, escolha o repositório e a branch e informe `_app.py` como arquivo principal.
3. Inicie a publicação. O Streamlit instala as dependências de `requirements.txt`; não é necessário instalar Node.js no servidor.

## Atualizar o site

Após alterar o código React, execute `npm install` se necessário e depois `npm run build:streamlit`. Envie ao GitHub tanto as alterações no código quanto o conteúdo atualizado de `static/site`. Sem essa compilação, a versão exibida no Streamlit não será atualizada.

Para testar localmente a versão Streamlit, instale as dependências com `pip install -r requirements.txt` e execute `streamlit run _app.py`. O desenvolvimento React continua disponível com `npm run dev`.

## Avaliações do Google

Para atualizar a nota geral, o total de avaliações e o link direto pelo Google Maps, configure `VITE_GOOGLE_MAPS_KEY` e `VITE_GOOGLE_PLACE_ID` em `.env.local` antes de iniciar o Vite ou gerar a compilação. Use o Place ID da ficha da Quero Segurança e uma chave de navegador com as APIs Maps JavaScript e Places (New) habilitadas. Restrinja a chave às URLs de teste e produção e mantenha `.env.local` fora do repositório.

Sem essa configuração, a seção exibe a nota verificada com a data de consulta e o link para o perfil. Os três depoimentos selecionados aparecem em ambos os casos. Após configurar ou trocar os valores, reinicie o Vite e gere novamente a versão do Streamlit.

## Cotações do Portal do Produtor

O workflow quotes.yml consulta Agrolink e Cepea a cada 15 minutos e publica quotes.json na branch pública quotes com o GITHUB_TOKEN (contents: write). Confira a primeira execução após integrar na main. Se necessário, execute manualmente em Actions. A agenda pode sofrer atrasos. Para renovar a referência incorporada antes da build, execute `python scripts/quotes.py src/quotes.json`.

O portal consulta o arquivo e a PTAX a cada minuto com a aba visível. Os cards exibem a data atual de Brasília. A data do boletim aparece ao passar o cursor sobre a data do card. Verifique as permissões de uso dos indicadores antes da publicação comercial.
