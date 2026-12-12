# Deploy do Quero Segurança

## Arquitetura e ambiente local

React, TypeScript e Vite compilam a página única em `dist/`. A navegação usa âncoras como `/#solucoes` e `/#contato`. O projeto tem uma dependência de React Router, mas a entrada atual não a usa. Na Hostinger, o servidor entrega HTML, CSS, JavaScript e imagens. Node e Python só são usados na estação de trabalho ou no runner. A publicação alternativa do Streamlit continua documentada no README. Ela carrega `static/site` a partir de `_app.py`.

Use Node 22.24.0 com npm e Python 3.13 para as ferramentas de hospedagem no Windows. O runner Ubuntu usa o Python fornecido pela imagem.

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run lint
npm.cmd test --if-present
npm.cmd run build
python scripts/hostinger.py validate dist
npm.cmd run preview -- --host 127.0.0.1
```

`lint` verifica tipos. O projeto ainda não tem suíte de testes configurada. Em preview, teste navegação desktop e móvel, acesso direto a `/#contato`, atualização, imagens, galeria, cópia do e-mail e a abertura do WhatsApp com dados fictícios, sem enviar a mensagem. O formulário monta o texto no navegador. O mapa, o clima, o câmbio, o widget de milho, as imagens externas e a fonte Inter dependem dos provedores usados no site. Café e soja exibem o boletim incorporado em produção. A busca em tempo real da Página Rural só ocorre no servidor de desenvolvimento do Vite. Avaliações do Google usam dados incorporados enquanto as variáveis opcionais estiverem ausentes.

`VITE_GOOGLE_MAPS_KEY` e `VITE_GOOGLE_PLACE_ID` são incorporados ao JavaScript. Restrinja a chave de navegador ao domínio e às APIs necessárias. Guarde valores locais em `.env.local` e mantenha os arquivos de acesso e ambientes fora do Git.

## Auditoria e backup do WordPress

O acesso FTPS explícito ao hostname oficial `srv1530.hstgr.io` negociou TLS 1.3 com cadeia e nome válidos. O alias do domínio falhou na validação de nome. O hostname oficial também resolve para um IP diferente do alias. Confirme com o responsável pela hospedagem que ele pertence a esta conta e confira se o diretório autenticado contém o WordPress esperado. Para confirmação independente, compare um arquivo de verificação público ou o `robots.txt` baixado com a resposta HTTPS do domínio. O script autentica após validar TLS e exige proteção no canal de dados. Se o hostname oficial mudar, valide o novo nome com o fornecedor. Uma alternativa com fingerprint exige confirmação do SHA-256 por um canal confiável, validação dos canais de controle e dados e um procedimento de rotação.

Execute em um terminal interativo. O programa pede a senha com entrada oculta e usa apenas comandos de leitura na hospedagem.

```powershell
python scripts/hostinger.py backup --host srv1530.hstgr.io --user USUARIO_FTPS --destination "$env:LOCALAPPDATA/QueroSeguranca/backups"
```

Cada pasta datada contém `files/` e `manifest.jsonl`, com diretórios, tamanhos recebidos, SHA-256 e falhas. Restrinja a pasta à conta local e preserve uma cópia privada e criptografada fora da máquina. Confira em particular os arquivos ocultos, `.htaccess`, `wp-config.php`, temas, plugins, uploads e arquivos de verificação. Compare a listagem do cliente incluindo ocultos com o manifesto, pois o servidor pode omitir entradas. Os hashes registram os bytes baixados, e os tamanhos são comparados com o inventário FTPS. Arquivos alterados enquanto a cópia está em andamento podem exigir novo backup coordenado com o fornecedor. Se o servidor não oferecer MLSD, solicite um snapshot pelo painel ou use a listagem completa em um cliente FTPS com TLS validado.

O modo `--audit-only` copia os arquivos da raiz e inventaria os arquivos do All-in-One WP Migration, sem percorrer o restante da árvore. Para backup completo, use o comando sem a opção. O script informa a cada 100 arquivos e retoma a transferência em caso de queda recuperável.

Após o término, confira a integridade local com `python scripts/hostinger.py verify-backup CAMINHO_DA_PASTA_DATADA`. O comando compara o inventário, os tamanhos e os hashes com o manifesto.

Confira se `wp-content/ai1wm-backups` contém um `.wpress` recente e íntegro. Solicite ao responsável uma exportação SQL completa da base usada pelo WordPress ou um snapshot restaurável de arquivos e banco do mesmo ponto no tempo. Peça data e fuso, nome da base, versão de PHP e do banco, instruções de recuperação e confirmação de quem pode restaurar. Valide o material em ambiente privado com importação de teste, carga da página inicial, páginas internas, administração, mídia e formulários. O manifesto de FTPS reporta o banco como não verificado. Se houver arquivos de backup ou configuração sob a raiz pública, confira as regras de bloqueio com o fornecedor antes de mudar qualquer acesso.

Leia o `.htaccess` e os arquivos de configuração localmente com cuidado para não reproduzir dados sensíveis. Registre redirecionamentos, início dos blocos gerenciados pelo WordPress, regras LiteSpeed, cabeçalhos, permissões e arquivos de integração. A auditoria HTTP observou cache LiteSpeed e Hostinger CDN, Rank Math, e referências públicas a Google Tag Manager e Facebook. Confirme a configuração de consentimento, propriedade dos IDs e necessidade de reaproveitamento antes de portar tags. Preserve o sitemap e verificação de propriedade. As páginas de produtos, planos, blog, política de privacidade, rastreamento e páginas de contato existentes têm URLs próprias e devem continuar acessíveis na transição.

Na auditoria de 10/12/2026, o `robots.txt` obtido via FTPS coincidiu com o publicado, e o diretório `ai1wm-backups` tinha seis arquivos auxiliares sem arquivo `.wpress`. A raiz contém um arquivo HTML de verificação do Google. O domínio redirecionou HTTP para HTTPS com 301. Consultas públicas com HEAD retornaram 403 para `wp-config.php`, `xmlrpc.php`, `.htaccess` e o diretório `ai1wm-backups`. Uma URL inexistente retornou 404. Preserve esse comportamento na homologação.

A auditoria também identificou o conector VirusDie na raiz. Confirme com o responsável pela hospedagem que a integração continua prevista. Um arquivo de inventário na raiz respondeu com HTTP 200 e a cópia FTPS continha caminhos internos do servidor. Revise a exposição desse inventário com o responsável antes do corte.

## Primeira publicação

1. Confirme a raiz pública e inventário FTPS, valide backup de arquivos e banco, analise `.htaccess`, confirme com o fornecedor como invalidar cache de `/` no LiteSpeed e na CDN sem perder as demais proteções. Faça uma lista dos arquivos ocultos e das rotas encontradas. Guarde os bytes originais de `.htaccess` fora do Git.
2. Prefira homologação com proteção de acesso e cabeçalho `X-Robots-Tag: noindex`. Se a conta não tiver um ambiente privado, use preview local e faça a validação por HTTPS durante a janela autorizada. Não exponha snapshots WordPress.
3. Depois da aprovação específica, prepare `dist/` com `npm run build -- --base=/_qs-releases/<SHA>-<ID>-<TENTATIVA>/`. Use um SHA Git de 40 caracteres e identificadores numéricos positivos. Valide com `python scripts/hostinger.py validate dist --release <SHA>-<ID>-<TENTATIVA>`. Use uma versão registrada e associe o diretório ao commit.
4. Crie `_qs-releases/` sob a raiz confirmada e envie somente `dist/assets/` e `dist/images/` para a pasta da versão. Verifique por HTTPS os bytes, status e tipos de conteúdo. Envie `dist/index.html` como `_qs-current.html` somente após conferir se os nomes estão livres. Mantenha diretórios com listagem desabilitada e inclua proteção para acesso direto às entradas de trabalho. Prove em ambiente de teste que o FTPS aceita substituir um arquivo por renomeação na mesma pasta sem primeiro removê-lo.
5. Durante a janela autorizada, use uma cópia revisada de `.htaccess`, mesclada com o arquivo real. Adicione uma reescrita interna apenas de `/` para `_qs-current.html`, com fallback para o WordPress quando a entrada estática estiver ausente. A condição e a posição exatas dependem das regras atuais de HTTPS, cache, redirecionamento e WordPress. Configure o HTML da raiz para revalidar ou ignorar o cache aprovado pelo fornecedor e invalide a home antiga. Preserve as regras existentes e valide em seguida. Essa etapa inicial altera `.htaccess` e acrescenta a entrada e recursos da nova versão. A estratégia mantém `index.php`, `wp-*`, diretórios WordPress, URLs antigas, sitemap, `robots.txt` e arquivos de verificação disponíveis.
6. Valide `https://queroseguranca.com.br/` com e sem parâmetros, em sessões novas e com cache. Teste a home, âncoras com recarga, links e imagens, contatos e WhatsApp, páginas e sitemap do WordPress, HTTPS, cabeçalhos, console e requisições. Verifique que uma URL desconhecida retorna 404 e que as proteções de arquivos sensíveis seguem funcionando. Verifique canonical, meta descrição, Open Graph e favicon da nova home. A migração integral do blog, política de privacidade e demais páginas exige conteúdo equivalente e um mapa de URLs aprovado antes de retirar o WordPress.

No `.htaccess` auditado, o bloco abaixo é candidato à homologação entre o fim do hardening e o início do bloco gerenciado pelo WordPress. Preserve os blocos LiteSpeed, hardening, WordPress e PHP. Confirme em homologação o tratamento de cache pelo LiteSpeed e pela CDN. Teste `/`, `/?utm_source=teste`, `/?s=teste`, `/?rest_route=/`, `/contato/` e um arquivo da versão. O bloco trata GET e HEAD da home e preserva parâmetros de busca, conteúdo e API do WordPress.

```apache
# BEGIN Quero Seguranca
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{THE_REQUEST} "!\s/+[?\s]"
RewriteRule ^_qs-(?:current|pending-[0-9a-f-]+)\.html$ - [F,L,NC]
RewriteRule ^_qs-current\.html$ - [E=Cache-Control:no-cache]

RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$
RewriteCond %{QUERY_STRING} ^$ [OR]
RewriteCond %{QUERY_STRING} ^(?:(?:qs-check|utm_[A-Za-z0-9_]+|gclid|fbclid|_ga)=[^&]*&)*(?:qs-check|utm_[A-Za-z0-9_]+|gclid|fbclid|_ga)=[^&]*$
RewriteCond %{DOCUMENT_ROOT}/_qs-current.html -f
RewriteRule ^$ _qs-current.html [L]
</IfModule>
<IfModule mod_headers.c>
<Files "_qs-current.html">
Header always set Cache-Control "no-store"
</Files>
</IfModule>
# END Quero Seguranca
```

## Git e GitHub Actions

Revise `git status`, `git diff` e a lista de arquivos do commit. Use `git add` com caminhos explícitos e `git commit -m "Prepara deploy do site na Hostinger"`. Envie a branch ou abra PR após autorização. PRs com destino à `main` só executam validação. Pushes e execuções manuais na `main` também podem publicar no ambiente `production`.

No GitHub, abra **Settings → Environments → New environment**, crie `production` e limite a branch à `main`. Configure revisores quando disponíveis no plano. Dentro do ambiente, abra **Environment secrets → Add secret** e cadastre:

| Nome | Valor |
| --- | --- |
| `FTP_HOST` | Hostname validado da conta, atualmente `srv1530.hstgr.io` |
| `FTP_PORT` | `21` |
| `FTP_USERNAME` | Usuário FTPS da conta |
| `FTP_PASSWORD` | Senha FTPS, digitada diretamente no GitHub |
| `FTP_REMOTE_DIR` | Raiz confirmada via FTPS, `/` apenas se a auditoria confirmar |
| `VITE_GOOGLE_MAPS_KEY` | Opcional, chave de navegador restrita |

Cadastre `VITE_GOOGLE_PLACE_ID` em **Environment variables** se quiser consultar a nota, o total e o link de avaliações em tempo real com a chave opcional. O site já exibe a nota registrada, os depoimentos e o link público sem essas configurações.

1. Para o primeiro deploy pelo Actions após a migração, deixe `HOSTINGER_AUTO_DEPLOY_ENABLED` ausente ou com valor `false` em **Settings → Secrets and variables → Actions → Variables**, no nível do repositório.
2. Defina `HOSTINGER_DEPLOY_ENABLED=true` no ambiente `production`. Em **Actions → Site Quero Segurança → Run workflow**, selecione `main` e marque **Publicar a versão na Hostinger**. Com a opção desmarcada, a execução só compila e valida.
3. Após confirmar o sucesso do deploy manual, defina `HOSTINGER_AUTO_DEPLOY_ENABLED=true` no repositório. Os próximos pushes na `main` poderão publicar enquanto `HOSTINGER_DEPLOY_ENABLED` estiver ativo. Para bloquear publicações manuais e automáticas, defina `HOSTINGER_DEPLOY_ENABLED=false`.

O runner valida os artefatos, verifica os recursos na pasta da nova versão por HTTPS e troca `_qs-current.html` com renomeação FTPS. O workflow serializa publicações e guarda a build e a entrada anterior como artefatos. O script prepara e verifica uma cópia remota da entrada anterior antes da troca. Em caso de falha durante ou após a ativação, ele reconecta por FTPS, confirma a entrada ativa e restaura a cópia anterior quando a entrada ainda é a desta publicação. A execução registra a falha mesmo se a restauração for bem-sucedida. Se o runner for encerrado abruptamente, confira a entrada ativa e use o artefato de rollback se necessário.

Cada publicação usa URLs novas para seus recursos, então arquivos em cache de versões anteriores continuam associados àquelas versões. A home deve responder com `Cache-Control: no-store`. O script compara o HTML com e sem parâmetro, incluindo uma solicitação comum para `/`. Se a CDN devolver HTML divergente, o deploy falha e tenta restaurar a entrada. Se a restauração for confirmada por FTPS mas a CDN continuar entregando HTML divergente, confira os cabeçalhos e, se necessário, invalide o cache de `/` no hPanel antes de tentar novamente. [Como funciona o cache da Hostinger CDN](https://www.hostinger.com/support/how-hostinger-cdn-caching-works/)

## Rollback

- **Primeiro corte para React**. Envie uma cópia intacta do `.htaccess` original para um arquivo temporário e restaure-o pelo método de renomeação já testado. Invalide o cache da home com o fornecedor e verifique o conteúdo do WordPress, as rotas internas e cabeçalhos em HTTPS. O corte depende só dessa regra, portanto os arquivos estáticos podem ficar até a limpeza autorizada. Se houver corrupção de arquivos, restaure o snapshot validado com o responsável. Se houve alteração no banco, coordene a recuperação dos dados e verifique com o responsável quais dados novos precisam ser preservados antes de importar um snapshot.
- **Publicações React posteriores**. Em **Actions**, baixe o artefato `rollback-<versão>` do deploy afetado ou recupere o `index.html` do artefato da versão estável. Confira que os recursos referenciados seguem disponíveis e copie a entrada para um arquivo temporário aprovado na raiz. Verifique os bytes e faça a renomeação para `_qs-current.html`. Invalide o cache conforme necessário e repita a validação HTTPS. Baixe os artefatos estáveis antes do vencimento e mantenha-os fora da pasta pública.

Referências oficiais do [hPanel e detalhes do servidor](https://www.hostinger.com/support/1583276-how-to-find-the-details-of-your-hosting-plan-in-hostinger/) e dos [ambientes de deploy no GitHub](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).
