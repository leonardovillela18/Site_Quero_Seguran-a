"""Read-only FTPS backup and static release publishing."""

import argparse
import errno
import ftplib
import getpass
import hashlib
import io
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import socket
import ssl
import sys
import tempfile
import time
from datetime import datetime
from html.parser import HTMLParser
from urllib.parse import quote
from urllib.error import HTTPError
from urllib.request import Request, urlopen


ORIGIN = "https://queroseguranca.com.br"
PUBLISH_HOST = "srv1530.hstgr.io"
ENTRY = "_qs-current.html"
RELEASES = "_qs-releases"
ASSET = re.compile(r"(assets|images)/[A-Za-z0-9_.-]+")


class EntryReferences(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and attrs.get("type") == "module":
            self.references["js"] = attrs.get("src", "")
        if tag == "link" and attrs.get("rel") in {"stylesheet", "icon"}:
            self.references[attrs["rel"]] = attrs.get("href", "")


def artifact(directory, base):
    index = directory / "index.html"
    files = []
    for path in sorted(directory.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Link inesperado: {path}")
        if path.is_dir():
            continue
        if path != index:
            relative = path.relative_to(directory).as_posix()
            if not ASSET.fullmatch(relative) or path.suffix.lower() not in {
                ".js", ".css", ".png", ".jpg", ".jpeg", ".jfif", ".webp", ".svg", ".woff2",
            } or not path.stat().st_size:
                raise ValueError(f"Artefato inesperado: {relative}")
            files.append((relative, path))
    entry = index.read_bytes()
    parser = EntryReferences()
    parser.feed(entry.decode("utf-8"))
    if parser.references.keys() != {"js", "stylesheet", "icon"}:
        raise ValueError("HTML sem JavaScript, CSS ou favicon")
    paths = {base + relative for relative, _ in files}
    for kind, suffix in (("js", ".js"), ("stylesheet", ".css"), ("icon", ".png")):
        value = parser.references[kind]
        if value not in paths or not value.endswith(suffix):
            raise ValueError(f"Referência inválida no HTML: {kind} {value}")
    for required in ("images/logo.png", "images/nossa-historia.jpg"):
        if base + required not in paths:
            raise ValueError(f"Imagem ausente: {required}")
    return entry, files


def connect(host, port, username, password, root, *, attempts=1):
    if not re.fullmatch(r"(?:[a-zA-Z0-9-]+\.)+[a-zA-Z0-9-]+", host):
        raise ValueError("Use o hostname FTPS confirmado pelo fornecedor")
    if not re.fullmatch(r"/(?:[A-Za-z0-9_.-]+/)*[A-Za-z0-9_.-]*", root) or any(
        part in {".", ".."} for part in root.split("/")
    ):
        raise ValueError("Raiz FTPS inválida")
    context = ssl.create_default_context()
    for attempt in range(attempts):
        ftp = ftplib.FTP_TLS(context=context, timeout=45)
        try:
            # After a routing failure, retry over IPv4 while keeping the TLS hostname.
            address = host
            if attempt:
                addresses = socket.getaddrinfo(host, port, socket.AF_INET, socket.SOCK_STREAM)
                address = addresses[(attempt - 1) % len(addresses)][4][0]
            ftp.connect(address, port)
            ftp.host = host
            break
        except OSError as error:
            ftp.close()
            family = "IPv4" if attempt else "DNS/TCP"
            print(f"Conexão FTPS ({family}), tentativa {attempt + 1}/{attempts}: {error}", flush=True)
            if attempt + 1 == attempts or not (
                isinstance(error, TimeoutError) or error.errno in {
                    errno.ENETUNREACH, errno.EHOSTUNREACH, errno.ETIMEDOUT,
                    errno.ECONNRESET, errno.ECONNREFUSED, socket.EAI_AGAIN,
                }
            ):
                raise
            time.sleep(5 * (attempt + 1))
        except Exception:
            ftp.close()
            raise
    try:
        ftp.auth()
        ftp.login(username, password)
        ftp.prot_p()
        ftp.cwd(root)
        return ftp
    except Exception:
        ftp.close()
        raise


def verify_http(path, expected, expected_types, image=False, revalidate=True):
    headers = {"Accept-Encoding": "identity"}
    if revalidate:
        headers["Cache-Control"] = "no-cache"
    request = Request(ORIGIN + path, headers=headers)
    with urlopen(request, timeout=30) as response:
        if response.url != request.full_url or response.headers.get_content_type() not in expected_types:
            raise ValueError(f"URL ou Content-Type inesperado: {path}")
        if image:
            kind = response.headers.get_content_type()
            start = response.read(16)
            signatures = {
                "image/png": b"\x89PNG\r\n\x1a\n",
                "image/jpeg": b"\xff\xd8\xff",
                "image/jfif": b"\xff\xd8\xff",
                "text/plain": b"\xff\xd8\xff",
                "application/octet-stream": b"\xff\xd8\xff",
                "image/webp": b"RIFF",
                "image/svg+xml": b"",
            }
            if not start or not start.startswith(signatures[kind]) or (
                kind == "image/webp" and start[8:12] != b"WEBP"
            ):
                raise ValueError(f"Resposta sem assinatura de imagem válida: {path}")
        elif response.read(len(expected) + 1) != expected:
            cache_status = response.headers.get("x-hcdn-cache-status", "ausente")
            raise ValueError(f"Conteúdo diferente do artefato: {path} (cache CDN: {cache_status})")


def upload_resources(ftp, release, files, resume=False):
    base = f"/{RELEASES}/{release}/"
    release_dir = f"{RELEASES}/{release}"
    existing = {}
    if resume:
        existing = dict(ftp.mlsd(RELEASES))
    if release not in existing:
        ftp.mkd(release_dir)
    elif existing[release].get("type") != "dir":
        raise ValueError("A pasta de versão já existe com outro tipo")
    existing = dict(ftp.mlsd(release_dir)) if resume else {}
    remote_files = set()
    for folder in sorted({relative.split("/")[0] for relative, _ in files}):
        if folder not in existing:
            ftp.mkd(f"{release_dir}/{folder}")
        elif existing[folder].get("type") != "dir":
            raise ValueError(f"O caminho já existe com outro tipo: {folder}")
        if resume:
            for name, facts in ftp.mlsd(f"{release_dir}/{folder}"):
                if facts.get("type") in {"cdir", "pdir"}:
                    continue
                if facts.get("type") != "file" or not ASSET.fullmatch(f"{folder}/{name}"):
                    raise ValueError(f"Entrada inesperada na pasta da versão: {folder}/{name}")
                remote_files.add(f"{folder}/{name}")
    for number, (relative, path) in enumerate(files, start=1):
        uploaded = path.read_bytes()
        remote = f"{release_dir}/{relative}"
        if relative in remote_files:
            if retrieve(ftp, remote) != uploaded:
                raise ValueError(f"Arquivo remoto difere da build: {relative}. Use uma versão nova.")
        else:
            checked_upload(ftp, remote, uploaded)
        content_types = {
            ".js": {"text/javascript", "application/javascript", "application/x-javascript"},
            ".css": {"text/css"},
            ".png": {"image/png"},
            ".jpg": {"image/jpeg"},
            ".jpeg": {"image/jpeg"},
            ".jfif": {"image/jpeg", "image/jfif", "application/octet-stream", "text/plain"},
            ".webp": {"image/webp"},
            ".svg": {"image/svg+xml"},
            ".woff2": {"font/woff2", "application/font-woff"},
        }
        suffix = path.suffix.lower()
        if suffix in {".png", ".jpg", ".jpeg", ".jfif", ".webp"}:
            verify_http(base + quote(relative), uploaded, content_types[suffix] | {"image/webp"}, image=True)
        else:
            verify_http(base + quote(relative), uploaded, content_types[suffix])
        if resume and (number % 10 == 0 or number == len(files)):
            print(f"{number}/{len(files)} recursos conferidos", flush=True)


def retrieve(ftp, name):
    received = io.BytesIO()
    ftp.retrbinary(f"RETR {name}", received.write)
    return received.getvalue()


def checked_upload(ftp, name, contents):
    ftp.storbinary(f"STOR {name}", io.BytesIO(contents))
    if retrieve(ftp, name) != contents:
        raise ValueError(f"Conteúdo enviado difere do original: {name}")


def replacement_rules(baseline):
    marker = b"# BEGIN WordPress"
    if baseline.count(marker) != 1 or b"# BEGIN Quero Seguranca" in baseline:
        raise ValueError("O .htaccess original não corresponde ao formato auditado")
    cache_lookup = re.compile(rb"(?im)^([ \t]*)CacheLookup[ \t]+(?:public[ \t]+)?on[ \t]*(?=\r?$)")
    adjusted, count = cache_lookup.subn(rb"\1CacheLookup public off", baseline)
    if count != 1:
        raise ValueError("O bloco de cache no .htaccess original não corresponde ao auditado")
    rules = rb"""
# BEGIN Quero Seguranca
<IfModule LiteSpeed>
CacheDisable public /
</IfModule>
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule ^$ - [E=Cache-Control:no-cache]
RewriteRule ^$ _qs-current.html [L]
RewriteCond %{THE_REQUEST} "!\s/+[?\s]"
RewriteRule ^_qs-current\.html$ - [R=404,L]
RewriteRule ^_qs-current\.html$ - [E=Cache-Control:no-cache,L]
RewriteRule ^(?:robots\.txt|google[A-Za-z0-9]+\.html)$ - [L]
RewriteRule ^_qs-releases/[0-9a-f]{40}-[1-9][0-9]*-[1-9][0-9]*/(?:assets|images)/[A-Za-z0-9_.-]+$ - [L]
RewriteRule ^ - [R=404,L]
</IfModule>
<IfModule mod_mime.c>
AddType image/jpeg .jfif
</IfModule>
<IfModule mod_headers.c>
<Files "_qs-current.html">
Header always set Cache-Control "no-store"
</Files>
</IfModule>
# END Quero Seguranca

"""
    if b"\r\n" in baseline:
        rules = rules.replace(b"\n", b"\r\n")
    return adjusted.replace(marker, rules + marker, 1)


def first_publish(open_connection, baseline, release, entry, files):
    updated = replacement_rules(baseline)
    purge_token = secrets.token_hex(24)
    purge_rules = (
        '\n<IfModule mod_setenvif.c>\n'
        f'SetEnvIf X-Quero-Refresh "^{purge_token}$" QS_REFRESH=1\n'
        '</IfModule>\n'
        '<IfModule mod_headers.c>\n'
        'Header always set X-LiteSpeed-Purge "*" env=QS_REFRESH\n'
        '</IfModule>\n'
    ).encode("ascii")
    with_purge = updated + purge_rules
    staging = f".qs-config-{release}"
    purge_staging = f".qs-refresh-{release}"
    rollback = f".qs-rollback-{release}"
    rollback_ready = False
    activation_attempted = False
    try:
        with open_connection() as ftp:
            if retrieve(ftp, ".htaccess") != baseline:
                raise ValueError("O .htaccess remoto mudou desde o backup. Corte interrompido.")
            entries = {name: facts.get("type") for name, facts in ftp.mlsd()}
            entry_staged = ENTRY in entries
            if entry_staged and retrieve(ftp, ENTRY) != entry:
                raise ValueError(f"A entrada {ENTRY} já existe e pertence a outra versão.")
            if RELEASES not in entries:
                ftp.mkd(RELEASES)
            elif entries[RELEASES] != "dir":
                raise ValueError("O caminho de versões já existe com outro tipo")
            print(f"Enviando e verificando {len(files)} recursos por HTTPS…", flush=True)
            upload_resources(ftp, release, files, resume=True)
            if not entry_staged:
                checked_upload(ftp, f".qs-entry-{release}", entry)
            checked_upload(ftp, staging, updated)
            checked_upload(ftp, purge_staging, with_purge)
            checked_upload(ftp, rollback, baseline)
            rollback_ready = True
            if retrieve(ftp, ".htaccess") != baseline:
                raise ValueError("O .htaccess mudou durante a preparação. Corte interrompido.")
            if not entry_staged:
                ftp.rename(f".qs-entry-{release}", ENTRY)
            activation_attempted = True
            ftp.rename(purge_staging, ".htaccess")
            if retrieve(ftp, ".htaccess") != with_purge:
                raise ValueError("O servidor não confirmou a configuração de publicação")
            refresh = Request(
                f"{ORIGIN}/{RELEASES}/{release}/images/logo.png?qs-refresh={time.time_ns()}",
                headers={"X-Quero-Refresh": purge_token, "Cache-Control": "no-cache"},
            )
            try:
                with urlopen(refresh, timeout=20) as response:
                    if response.headers.get_content_maintype() != "image":
                        raise ValueError("A URL de atualização de cache respondeu com conteúdo inesperado")
            finally:
                ftp.rename(staging, ".htaccess")
        check = f"{release}-{time.time_ns()}"
        verify_http(f"/?qs-check={check}", entry, {"text/html"})
        try:
            with urlopen(f"{ORIGIN}/blog/?qs-check={check}", timeout=20):
                raise ValueError("A rota antiga do WordPress ainda está acessível")
        except HTTPError as error:
            if error.code != 404:
                raise
        try:
            verify_http("/", entry, {"text/html"})
        except ValueError:
            with urlopen(ORIGIN + "/", timeout=20) as response:
                if response.headers.get("x-hcdn-cache-status", "").upper() != "HIT":
                    raise
            print("Novo site ativo na origem. A CDN ainda entrega a página antiga em cache. "
                  "Solicite a limpeza do cache do domínio antes de considerar a publicação concluída.", flush=True)
            return
        print(f"Publicação verificada em {ORIGIN}/ — versão {release}", flush=True)
    except Exception:
        if rollback_ready and activation_attempted:
            with open_connection() as ftp:
                current = retrieve(ftp, ".htaccess")
                if current in (updated, with_purge):
                    ftp.rename(rollback, ".htaccess")
                    if retrieve(ftp, ".htaccess") != baseline:
                        raise ValueError("A restauração do .htaccess precisa de intervenção")
                    print("Falha na validação. .htaccess original restaurado via FTPS.", flush=True)
                elif current != baseline:
                    raise ValueError("O .htaccess mudou novamente. Confira o arquivo remoto antes de continuar.")
        raise


def verify_home(entry):
    verify_http(f"/?qs-check={time.time_ns()}", entry, {"text/html"})
    verify_http("/", entry, {"text/html"}, revalidate=False)


def restore_entry(open_connection, rollback, previous, entry):
    with open_connection() as ftp:
        active = retrieve(ftp, ENTRY)
        if active == previous:
            return
        if active != entry:
            raise ValueError("A entrada ativa mudou. Restauração automática interrompida.")
        if retrieve(ftp, rollback) != previous:
            raise ValueError("A cópia remota para restauração diverge da entrada anterior.")
        try:
            ftp.rename(rollback, ENTRY)
        except (ftplib.Error, OSError, EOFError) as error:
            # Confirm the result even if the server applied the rename and lost the reply.
            ftp.close()
            with open_connection() as check:
                if retrieve(check, ENTRY) != previous:
                    raise error
            return
        if retrieve(ftp, ENTRY) != previous:
            raise ValueError("O servidor não confirmou a restauração da entrada anterior.")


def publish(open_connection, directory, release, entry, files):
    pending = f".qs-pending-{release}"
    rollback = f".qs-rollback-entry-{release}"
    activation_attempted = False
    try:
        with open_connection() as ftp:
            previous = retrieve(ftp, ENTRY)
            parser = EntryReferences()
            parser.feed(previous.decode("utf-8"))
            if not re.fullmatch(
                rf"/{RELEASES}/[0-9a-f]{{40}}-[1-9][0-9]*-[1-9][0-9]*/assets/[A-Za-z0-9_.-]+\.js",
                parser.references.get("js", ""),
            ):
                raise ValueError("A entrada ativa não corresponde a uma versão do novo site")
            verify_home(previous)
            (directory.parent / "previous-index.html").write_bytes(previous)

            upload_resources(ftp, release, files)
            checked_upload(ftp, pending, entry)
            checked_upload(ftp, rollback, previous)
            if retrieve(ftp, ENTRY) != previous:
                raise ValueError("A entrada ativa mudou durante a preparação. Publicação interrompida.")
            activation_attempted = True
            ftp.rename(pending, ENTRY)
            if retrieve(ftp, ENTRY) != entry:
                raise ValueError("O servidor não confirmou a ativação da nova entrada.")
        verify_home(entry)
    except (Exception, KeyboardInterrupt) as publish_error:
        if activation_attempted:
            try:
                restore_entry(open_connection, rollback, previous, entry)
            except Exception as rollback_error:
                raise ValueError(f"Falha na publicação ({publish_error}). "
                                 f"Restauração FTPS pendente: {rollback_error}") from publish_error
            try:
                verify_home(previous)
            except Exception as http_error:
                raise ValueError(f"Falha na publicação ({publish_error}). Entrada anterior confirmada "
                                 f"via FTPS, mas a verificação HTTPS falhou: {http_error}") from publish_error
            print("Entrada anterior confirmada via FTPS e HTTPS.", flush=True)
        raise
    print(f"Versão ativa e verificada: {release}")


def windows_long_path(path):
    if os.name != "nt" or str(path).startswith("\\\\?\\"):
        return path
    value = str(path.absolute())
    if value.startswith("\\\\"):
        return Path("\\\\?\\UNC\\" + value[2:])
    return Path("\\\\?\\" + value)


def backup(open_connection, destination, audit_only, resume=None):
    repository = Path(__file__).resolve().parent.parent
    destination = destination.expanduser().resolve()
    if destination == repository or repository in destination.parents:
        raise ValueError("Escolha uma pasta fora do repositório")
    snapshot = resume.resolve() if resume else destination / datetime.now().astimezone().strftime("%Y-%m-%d_%H-%M-%S%z")
    if snapshot.parent != destination:
        raise ValueError("A pasta a retomar deve ficar dentro do destino indicado")
    tree = windows_long_path(snapshot / "files")
    manifest_path = snapshot / "manifest.jsonl"
    previous = {}
    reused = 0
    if resume:
        with manifest_path.open(encoding="utf-8") as source:
            records = [json.loads(line) for line in source]
        if not records or records[-1].get("status") != "incomplete":
            raise ValueError("A retomada exige que a cópia anterior tenha terminado como incompleta")
        previous = {row["path"]: row for row in records if row.get("type") == "file"}
    else:
        tree.mkdir(parents=True, exist_ok=False)
    print(f"Destino: {snapshot}", flush=True)
    failed = False
    copied = 0
    ftp = None

    def transfer(operation):
        nonlocal ftp
        for attempt in range(4):
            try:
                if ftp is None:
                    ftp = open_connection()
                return operation(ftp)
            except (ftplib.error_temp, ftplib.error_reply, ftplib.error_proto, EOFError,
                    TimeoutError, ConnectionError, ssl.SSLEOFError):
                if ftp is not None:
                    ftp.close()
                    ftp = None
                if attempt == 3:
                    raise
                print("Sessão FTPS interrompida. Reconectando…", flush=True)
                time.sleep(2 ** attempt)

    mode = "x"
    new_manifest = manifest_path
    if resume:
        handle, name = tempfile.mkstemp(prefix="manifest-retry-", suffix=".jsonl", dir=snapshot)
        os.close(handle)
        new_manifest = Path(name)
        mode = "w"
    with new_manifest.open(mode, encoding="utf-8") as manifest:
        def record(path, **details):
            manifest.write(json.dumps({"path": path, **details}, ensure_ascii=False) + "\n")
            manifest.flush()

        def inventory(remote):
            nonlocal failed
            try:
                return transfer(lambda server: list(server.mlsd(remote)))
            except (ftplib.Error, OSError, EOFError) as error:
                failed = True
                record(remote, error=str(error))
                return []

        def walk(remote, local, items=None):
            nonlocal failed, copied, reused
            if items is None:
                items = inventory(remote)
            for name, facts in sorted(items, key=lambda item: (item[1].get("type") == "dir", item[0])):
                kind = facts.get("type")
                if name in {".", ".."} or kind in {"cdir", "pdir"}:
                    continue
                path = remote.rstrip("/") + "/" + name
                target = local / name
                partial = None
                try:
                    if (
                        re.search(r'[<>:"/\\|?*\x00-\x1f]', name) or name.endswith((" ", "."))
                        or (os.name == "nt" and os.path.isreserved(name)) or target.is_symlink()
                    ):
                        raise ValueError("Nome remoto incompatível com o destino local")
                    if kind == "dir":
                        target.mkdir(exist_ok=bool(resume))
                        record(path, type="dir")
                        if not audit_only:
                            walk(path, target)
                    elif kind == "file":
                        if target.exists():
                            prior = previous.get(path)
                            if (
                                prior and target.is_file() and target.stat().st_size == prior["size"]
                                and prior["size"] == int(facts["size"]) and prior.get("modify") == facts.get("modify")
                            ):
                                record(path, type="file", size=prior["size"], sha256=prior["sha256"],
                                       modify=prior.get("modify"))
                                reused += 1
                                continue
                            raise ValueError("Arquivo existente difere do inventário. Preserve a cópia e revise a divergência.")
                        with tempfile.NamedTemporaryFile(dir=snapshot, prefix="transfer-", delete=False) as output:
                            partial = windows_long_path(Path(output.name))
                            def download(server):
                                output.seek(0)
                                output.truncate()
                                server.retrbinary("RETR " + path, output.write)

                            transfer(download)
                        size = partial.stat().st_size
                        if size != int(facts["size"]):
                            raise ValueError(f"Tamanho divergente: {size} / {facts['size']}")
                        with partial.open("rb") as source:
                            digest = hashlib.file_digest(source, "sha256").hexdigest()
                        partial.rename(target)
                        partial = None
                        record(path, type="file", size=size, sha256=digest, modify=facts.get("modify"))
                        copied += 1
                        if copied % 100 == 0:
                            print(f"{copied} arquivos copiados", flush=True)
                    else:
                        raise ValueError(f"Tipo MLSD não suportado: {kind}")
                except (ftplib.Error, OSError, EOFError, ValueError, KeyError) as error:
                    failed = True
                    record(path, error=str(error))
                finally:
                    if partial is not None:
                        partial.unlink(missing_ok=True)

        try:
            items = inventory(".")
            for name, facts in inventory("./wp-content"):
                if name == "ai1wm-backups" and facts.get("type") == "dir":
                    for backup_name, backup_facts in inventory("./wp-content/ai1wm-backups"):
                        if backup_facts.get("type") == "file":
                            record("./wp-content/ai1wm-backups/" + backup_name, type="inventory",
                                   size=backup_facts.get("size"), modify=backup_facts.get("modify"))
            # Paths passed to FTP commands are relative to the root selected via CWD.
            walk(".", tree, items)
            for name in (".htaccess", "index.php", "wp-config.php", "wp-admin", "wp-content", "wp-includes"):
                if not (tree / name).exists():
                    failed = True
                    record(name, error="Item esperado ausente no backup")
            status = "audit_only" if audit_only else "files_copied"
            record(".", status="incomplete" if failed else status, database="unverified")
            print(f"{copied} arquivos copiados, {reused} reaproveitados. Manifesto: {manifest_path}", flush=True)
        finally:
            if ftp is not None:
                ftp.close()
    if resume:
        shutil.copyfile(manifest_path, new_manifest.with_suffix(".previous.jsonl"))
        new_manifest.replace(manifest_path)
    if failed:
        raise ValueError("Backup incompleto. Consulte manifest.jsonl")
    if resume:
        verify_backup(snapshot)


def verify_backup(snapshot):
    tree = windows_long_path((snapshot / "files").resolve())
    with (snapshot / "manifest.jsonl").open(encoding="utf-8") as manifest:
        records = [json.loads(line) for line in manifest]
    if not records or records[-1].get("status") != "files_copied" or any("error" in row for row in records):
        raise ValueError("O manifesto não registra uma cópia completa dos arquivos")

    expected = set()
    for row in records:
        if row.get("type") not in {"file", "dir"}:
            continue
        candidate = tree / row["path"]
        path = windows_long_path(candidate.resolve())
        if tree not in path.parents or candidate.is_symlink() or path in expected:
            raise ValueError(f"Caminho inválido no backup: {row['path']}")
        expected.add(path)
        if row["type"] == "dir":
            if not path.is_dir():
                raise ValueError(f"Diretório ausente: {row['path']}")
            continue
        if path.stat().st_size != row["size"]:
            raise ValueError(f"Tamanho divergente: {row['path']}")
        with path.open("rb") as source:
            if hashlib.file_digest(source, "sha256").hexdigest() != row["sha256"]:
                raise ValueError(f"SHA-256 divergente: {row['path']}")

    if set(tree.rglob("*")) != expected:
        raise ValueError("O conteúdo local do backup difere do inventário")
    count = sum(row.get("type") == "file" for row in records)
    print(f"{count} arquivos verificados contra o manifesto. Banco de dados não verificado.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    subcommands = parser.add_subparsers(dest="command", required=True)
    for command in ("validate", "publish"):
        options = subcommands.add_parser(command)
        options.add_argument("directory", type=Path)
        options.add_argument("--release", default="")
    options = subcommands.add_parser("first-publish")
    options.add_argument("directory", type=Path)
    options.add_argument("--release", required=True)
    options.add_argument("--baseline", type=Path, required=True)
    options.add_argument("--host", required=True)
    options.add_argument("--user", required=True)
    options.add_argument("--root", default="/")
    options = subcommands.add_parser("backup")
    options.add_argument("--host", required=True)
    options.add_argument("--user", required=True)
    options.add_argument("--port", type=int, default=21)
    options.add_argument("--root", default="/")
    options.add_argument("--destination", required=True, type=Path)
    options.add_argument("--audit-only", action="store_true", help="Copiar apenas arquivos da raiz e listar backups")
    options.add_argument("--resume", type=Path, help="Retomar a partir do manifesto de uma cópia incompleta")
    options = subcommands.add_parser("verify-backup")
    options.add_argument("snapshot", type=Path)
    args = parser.parse_args()

    if args.command == "verify-backup":
        verify_backup(args.snapshot)
        return

    if args.command == "backup":
        if args.resume and args.audit_only:
            raise ValueError("Use --resume sem --audit-only")
        if not sys.stdin.isatty():
            raise ValueError("Execute a cópia em um terminal interativo para digitar a senha")
        password = getpass.getpass("Senha FTPS: ")
        backup(lambda: connect(args.host, args.port, args.user, password, args.root),
               args.destination, args.audit_only, args.resume)
        return

    if args.release and not re.fullmatch(r"[0-9a-f]{40}-[1-9][0-9]*-[1-9][0-9]*", args.release):
        raise ValueError("Identificador de versão inválido")
    base = f"/{RELEASES}/{args.release}/" if args.release else "/"
    entry, files = artifact(args.directory, base)
    print(f"Build validada: HTML, {len(files)} recursos e referências locais")
    if args.command == "first-publish":
        if not sys.stdin.isatty():
            raise ValueError("Execute a publicação em um terminal interativo para digitar a senha")
        baseline = args.baseline.read_bytes()
        replacement_rules(baseline)
        password = getpass.getpass("Senha FTPS: ")
        first_publish(lambda: connect(args.host, 21, args.user, password, args.root),
                      baseline, args.release, entry, files)
    if args.command == "publish":
        if not args.release:
            raise ValueError("A publicação exige um identificador de versão")
        required = ("FTP_HOST", "FTP_PORT", "FTP_USERNAME", "FTP_PASSWORD", "FTP_REMOTE_DIR")
        settings = {name: os.environ.get(name) for name in required}
        if not all(settings.values()):
            raise ValueError("Configure as cinco variáveis FTPS no ambiente production")
        if settings["FTP_HOST"] != PUBLISH_HOST:
            raise ValueError(f"Configure FTP_HOST como {PUBLISH_HOST} para validar o certificado FTPS")

        def open_connection():
            return connect(
                PUBLISH_HOST, int(settings["FTP_PORT"]), settings["FTP_USERNAME"],
                settings["FTP_PASSWORD"], settings["FTP_REMOTE_DIR"],
                attempts=3,
            )

        publish(open_connection, args.directory, args.release, entry, files)


if __name__ == "__main__":
    try:
        main()
    except (ftplib.Error, OSError, ValueError, EOFError) as error:
        sys.exit(f"{type(error).__name__}: {error}")
