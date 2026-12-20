import base64
import importlib.util
import json
import os
import secrets
import shlex
import subprocess
import sys
import textwrap
from pathlib import Path

import docker_utils
from service_names import RENAMES
_run_container = docker_utils.run_container

def _run_tenant_container(config):
    config=dict(config)
    network=config.get('network')
    aliases=[old for old,current in RENAMES.items() if current==config.get('name')]
    if network and aliases and not config.get('networking_config'):
        config['networking_config']={network:docker_utils.DOCKER_CLIENT.api.create_endpoint_config(aliases=[config['name'],*aliases])}
    return _run_container(config)
from service_names import service_name
from local_developer import local_admin_ids

current_dir = Path(os.path.abspath(os.path.dirname(__file__)))
web_dir = current_dir / "web"
org_worker_dir = current_dir / "org-worker"
chat_worker_dir = current_dir / "chat-worker"
pidp_dir = current_dir.parent / "pidp"
if not pidp_dir.exists():
    pidp_dir = current_dir.parent / "PIdP"
local_dir = Path(os.getenv("ORGPORTAL_LOCAL_STATE_DIR", str(current_dir / ".local"))).expanduser().resolve()
local_certs_dir = local_dir / "certs"
local_nginx_conf = local_dir / "nginx.conf"
container_app_dir = "/app"

DEFAULT_PROD_IMAGE = "ghcr.io/juliancoy/orgportal:latest"
DEFAULT_DEV_IMAGE = (current_dir / "cloudflare" / "release-image.txt").read_text().strip()
DEFAULT_WORKER_IMAGE = DEFAULT_DEV_IMAGE
DEFAULT_DATA_SOURCE = "api"
DEFAULT_LOCAL_GATEWAY_PORT = "8443"
DEFAULT_WORKER_PORT = "8001"
DEFAULT_START_PROD = False
LOCAL_GATEWAY_ALIASES = ("localhost", "127.0.0.1", "bmoremedtech-local", "bmoremedtech-local-gateway", "local-orgportal")
PINNED_PIDP_ENV_KEYS = (
    "PIDP_SECRET_KEY",
    "PIDP_PII_ENCRYPTION_KEYS",
    "PIDP_JWT_PRIVATE_KEY",
    "PIDP_JWT_PUBLIC_KEY",
    "PIDP_JWT_ISSUER",
    "PIDP_JWT_AUDIENCE",
)


def _env_truthy(name: str, default: bool = False) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _docker_image_exists(image_ref: str) -> bool:
    proc = subprocess.run(
        ["docker", "image", "inspect", image_ref],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return proc.returncode == 0


def _set_env_default(name: str, value: str) -> None:
    if not (os.getenv(name) or "").strip():
        os.environ[name] = value


def _merge_csv_env_default(name: str, values: list[str]) -> None:
    merged: list[str] = []
    for item in (os.getenv(name) or "").split(","):
        clean = item.strip()
        if clean and clean not in merged:
            merged.append(clean)
    for value in values:
        clean = value.strip()
        if clean and clean not in merged:
            merged.append(clean)
    os.environ[name] = ",".join(merged)


def _remove_container(name: str) -> None:
    try:
        container = docker_utils.DOCKER_CLIENT.containers.get(name)
        container.stop()
        container.remove(force=True)
    except Exception:
        pass


def _parse_simple_env_file(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.exists() or not path.is_file():
        return values
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export ") :].strip()
        if "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip("'\"")
        if key:
            values[key] = value
    return values


def _ensure_env_key(path: Path, key: str, value: str) -> None:
    if not path.exists():
        path.write_text("", encoding="utf-8")
    lines = path.read_text(encoding="utf-8").splitlines()
    for raw in lines:
        stripped = raw.strip()
        if stripped.startswith("export "):
            stripped = stripped[len("export ") :].strip()
        if stripped.split("=", 1)[0].strip() == key:
            return
    suffix = "" if not lines else "\n"
    path.write_text(path.read_text(encoding="utf-8") + f"{suffix}{key}={value}\n", encoding="utf-8")


def _apply_pidp_secret_defaults() -> Path:
    selected_path = pidp_dir / ".env.pidp"
    file_values = _parse_simple_env_file(selected_path)
    if not file_values.get("PIDP_SECRET_KEY"):
        file_values["PIDP_SECRET_KEY"] = secrets.token_urlsafe(48)
        _ensure_env_key(selected_path, "PIDP_SECRET_KEY", file_values["PIDP_SECRET_KEY"])
        print(f"Generated persistent PIDP_SECRET_KEY in {selected_path}")
    if not file_values.get("PIDP_PII_ENCRYPTION_KEYS"):
        file_values["PIDP_PII_ENCRYPTION_KEYS"] = base64.urlsafe_b64encode(os.urandom(32)).decode("utf-8")
        _ensure_env_key(selected_path, "PIDP_PII_ENCRYPTION_KEYS", file_values["PIDP_PII_ENCRYPTION_KEYS"])
        print(f"Generated persistent PIDP_PII_ENCRYPTION_KEYS in {selected_path}")
    for key, value in file_values.items():
        os.environ.setdefault(key, value)
    for key in PINNED_PIDP_ENV_KEYS:
        if file_values.get(key):
            os.environ[key] = file_values[key].strip()
    if not os.getenv("PIDP_JWT_PRIVATE_KEY") and not os.getenv("PIDP_JWT_PUBLIC_KEY"):
        from cryptography.hazmat.primitives import serialization
        from cryptography.hazmat.primitives.asymmetric import rsa

        local_dir.mkdir(parents=True, exist_ok=True)
        key_path = local_dir / "pidp-jwt-private.pem"
        if not key_path.exists():
            private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
            key_path.write_bytes(private_key.private_bytes(
                serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                serialization.NoEncryption(),
            ))
        key_path.chmod(0o600)
        private_key = serialization.load_pem_private_key(key_path.read_bytes(), password=None)
        os.environ["PIDP_JWT_PRIVATE_KEY"] = key_path.read_text()
        os.environ["PIDP_JWT_PUBLIC_KEY"] = private_key.public_key().public_bytes(
            serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo,
        ).decode()
    return selected_path


def _wait_for_http(url: str, network_name: str, retries: int = 60, delay: int = 2, expect_status: int | None = None, host_header: str | None = None) -> None:
    print(f"Waiting for {url}")
    host_option = f' -H {shlex.quote("Host: " + host_header)}' if host_header else ''
    status_expr = ""
    if expect_status is not None:
        status_expr = f'test "$status" = "{expect_status}"'
    else:
        status_expr = 'test "$status" -ge 200 -a "$status" -lt 400'
    script = textwrap.dedent(
        f"""
        i=0
        while [ "$i" -lt {retries} ]; do
          status="$(curl -k -s -o /dev/null -w '%{{http_code}}' --connect-timeout 5{host_option} "$TEST_URL" || true)"
          if {status_expr}; then
            echo "Service $TEST_URL responded with $status"
            exit 0
          fi
          echo "Waiting for service at $TEST_URL (last status: $status)"
          i=$((i+1))
          sleep {delay}
        done
        echo "Timed out waiting for $TEST_URL"
        exit 1
        """
    )
    subprocess.check_call(
        [
            "docker",
            "run",
            "--rm",
            "--network",
            network_name,
            "-e",
            f"TEST_URL={url}",
            "curlimages/curl:8.11.0",
            "sh",
            "-c",
            script,
        ]
    )


def _normalize_public_base(url: str | None) -> str | None:
    value = (url or "").strip()
    if not value:
        return None
    if not value.startswith(("http://", "https://")):
        value = "https://" + value
    if not value.endswith("/"):
        value += "/"
    return value


def _derive_dev_base(prod_base: str | None) -> str | None:
    normalized = _normalize_public_base(prod_base)
    if not normalized:
        return None
    if "://portal." in normalized:
        return normalized.replace("://portal.", "://dev.portal.", 1)
    return normalized


def _host_from_base(url: str | None) -> str | None:
    normalized = _normalize_public_base(url)
    if not normalized:
        return None
    return normalized.split("://", 1)[1].strip("/") or None


def _resolve_prod_image() -> str:
    return (os.getenv("ORGPORTAL_PROD_IMAGE") or "").strip() or DEFAULT_PROD_IMAGE


def _default_pidp_base(portal_host: str | None, dev: bool = False) -> str:
    return "/pidp" if dev else "https://orgportal.cc/pidp"


def _load_pidp_editme():
    editme_path = pidp_dir / "pidp_editme.py"
    if not editme_path.exists():
        sample_path = pidp_dir / "pidp_editme.example.py"
        if sample_path.exists():
            editme_path.write_text(sample_path.read_text(encoding="utf-8"), encoding="utf-8")
        else:
            raise RuntimeError(f"PIdP configuration not found at {editme_path}")
    spec = importlib.util.spec_from_file_location("orgportal_pidp_editme", editme_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Unable to load PIdP configuration from {editme_path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _local_oauth_credentials(pidp_editme, provider):
    prefix = provider.upper()
    client_id = os.getenv(f"PIDP_{prefix}_CLIENT_ID") or os.getenv(f"{prefix}_CLIENT_ID") or getattr(pidp_editme, f"PIDP_{prefix}_CLIENT_ID", None)
    client_secret = os.getenv(f"PIDP_{prefix}_CLIENT_SECRET") or os.getenv(f"{prefix}_CLIENT_SECRET") or getattr(pidp_editme, f"PIDP_{prefix}_CLIENT_SECRET", None)
    placeholders = {f"{provider}-client-id", f"{provider}-client-secret", "changeme"}
    if not all(isinstance(value, str) and value.strip() and value.strip().lower() not in placeholders for value in (client_id, client_secret)):
        return None, None
    return client_id.strip(), client_secret.strip()


def local_identity_base(gateway_base):
    from urllib.parse import urlsplit
    url = urlsplit(gateway_base)
    return os.getenv('ORGPORTAL_LOCAL_IDENTITY_BASE_URL', f'https://id.localhost:{url.port or 8443}').rstrip('/')


def _pidp_env(pidp_editme, db_url: str, gateway_base: str, allowed_origins: list[str]) -> dict[str, str | None]:
    google_id, google_secret = _local_oauth_credentials(pidp_editme, "google")
    github_id, github_secret = _local_oauth_credentials(pidp_editme, "github")
    pidp_base = local_identity_base(gateway_base)
    account_app = os.getenv("ORGPORTAL_DEV_PIDP_APP_SLUG") or os.getenv("ORGPORTAL_PIDP_APP_SLUG", "orgportal")
    # SSO requires both the origin allowlist and an explicit client registration.
    # Keep local callbacks local; production registrations remain in PIdP.
    portal_clients = os.getenv("PIDP_PORTAL_CLIENTS_JSON") or json.dumps({
        origin: {"name": "Local OrgPortal", "accountApp": account_app, "callbacks": ["/auth/callback"]}
        for origin in allowed_origins
    })
    return {
        "DATABASE_URL": db_url,
        "SECRET_KEY": os.getenv("PIDP_SECRET_KEY", ""),
        "PII_ENCRYPTION_KEYS": os.getenv("PIDP_PII_ENCRYPTION_KEYS") or os.getenv("PII_ENCRYPTION_KEYS", ""),
        "AUTO_CREATE_TABLES": "true",
        "ADMIN_EMAILS": os.getenv("PIDP_ADMIN_EMAILS", ""),
        "ADMIN_USER_IDS": local_admin_ids(gateway_base, os.getenv("PIDP_ADMIN_USER_IDS", "")),
        "EMAIL_VERIFICATION_REQUIRED": os.getenv("PIDP_EMAIL_VERIFICATION_REQUIRED", "true"),
        "EMAIL_VERIFICATION_TOKEN_MINUTES": os.getenv("PIDP_EMAIL_VERIFICATION_TOKEN_MINUTES", "1440"),
        "EMAIL_VERIFICATION_DELIVERY": os.getenv("PIDP_EMAIL_VERIFICATION_DELIVERY", "log"),
        "EMAIL_FROM": os.getenv("PIDP_EMAIL_FROM", ""),
        "SMTP_HOST": os.getenv("PIDP_SMTP_HOST", ""),
        "SMTP_PORT": os.getenv("PIDP_SMTP_PORT", "587"),
        "SMTP_USERNAME": os.getenv("PIDP_SMTP_USERNAME", ""),
        "SMTP_PASSWORD": os.getenv("PIDP_SMTP_PASSWORD", ""),
        "SMTP_STARTTLS": os.getenv("PIDP_SMTP_STARTTLS", "true"),
        "GOOGLE_WORKSPACE_SMTP_USERNAME": os.getenv("PIDP_GOOGLE_WORKSPACE_SMTP_USERNAME", ""),
        "GOOGLE_WORKSPACE_SMTP_PASSWORD": os.getenv("PIDP_GOOGLE_WORKSPACE_SMTP_PASSWORD", ""),
        "GOOGLE_WORKSPACE_EMAIL_FROM": os.getenv("PIDP_GOOGLE_WORKSPACE_EMAIL_FROM", ""),
        "GOOGLE_WORKSPACE_ALLOWED_SENDERS": os.getenv("PIDP_GOOGLE_WORKSPACE_ALLOWED_SENDERS", ""),
        "PUBLIC_BASE_URL": pidp_base,
        "PORTAL_AUTH_ORIGINS": ",".join(allowed_origins),
        "PORTAL_CLIENTS_JSON": portal_clients,
        "PORTAL_SSO_APP_SLUG": os.getenv("ORGPORTAL_DEV_PIDP_APP_SLUG") or os.getenv("ORGPORTAL_PIDP_APP_SLUG", "orgportal"),
        "PORTAL_SHARED_IDENTITY": "true",
        "FRONTEND_REDIRECT_URL": f"{pidp_base}/profile",
        "GOOGLE_CLIENT_ID": google_id,
        "GOOGLE_CLIENT_SECRET": google_secret,
        "GOOGLE_REDIRECT_URI": f"{pidp_base}/auth/google/callback",
        "GITHUB_CLIENT_ID": github_id,
        "GITHUB_CLIENT_SECRET": github_secret,
        "GITHUB_REDIRECT_URI": f"{pidp_base}/auth/github/callback",
        "JWT_PRIVATE_KEY": os.getenv("PIDP_JWT_PRIVATE_KEY"),
        "JWT_PUBLIC_KEY": os.getenv("PIDP_JWT_PUBLIC_KEY"),
        "JWT_ISSUER": os.getenv("PIDP_JWT_ISSUER"),
        "JWT_AUDIENCE": os.getenv("PIDP_JWT_AUDIENCE"),
        "MINIO_ENDPOINT": getattr(pidp_editme, "MINIO_ENDPOINT", "http://minio:9000"),
        "MINIO_ACCESS_KEY": getattr(pidp_editme, "MINIO_ACCESS_KEY", "minio"),
        "MINIO_SECRET_KEY": getattr(pidp_editme, "MINIO_SECRET_KEY", "changeme"),
        "MINIO_BUCKET": getattr(pidp_editme, "MINIO_BUCKET", "pidp-avatars"),
        "MINIO_PUBLIC_BASE_URL": getattr(pidp_editme, "MINIO_PUBLIC_BASE_URL", f"{pidp_base}/s3"),
        "MINIO_USE_SSL": os.getenv("PIDP_MINIO_USE_SSL", os.getenv("MINIO_USE_SSL", "true")),
        "MINIO_SERVER_SIDE_ENCRYPTION": os.getenv(
            "PIDP_MINIO_SERVER_SIDE_ENCRYPTION",
            os.getenv("MINIO_SERVER_SIDE_ENCRYPTION", "AES256"),
        ),
        "ENV": "dev",
        "ALLOWED_ORIGINS": pidp_base,
        "ALLOWED_NATIVE_REDIRECT_SCHEMES": os.getenv("PIDP_ALLOWED_NATIVE_REDIRECT_SCHEMES", "org.arkavo.portal"),
        "ALLOW_CROSS_LANE_REDIRECT": "false",
        "ACCESS_TOKEN_EXPIRE_MINUTES": (
            os.getenv("PIDP_DEV_ACCESS_TOKEN_EXPIRE_MINUTES")
            or os.getenv("PIDP_ACCESS_TOKEN_EXPIRE_MINUTES")
            or "525600"
        ),
        # Native notifications avoid repeatedly scanning Linux bind mounts.
        "WATCHFILES_FORCE_POLLING": os.getenv("WATCHFILES_FORCE_POLLING", "false"),
        "BACKEND_IMAGE_RUNNING": "dev-bind-mount",
    }


def _ensure_local_tls_certificates() -> None:
    crt = local_certs_dir / "localhost.crt"
    key = local_certs_dir / "localhost.key"
    required_names = ["id.localhost", "portal.localhost", "localhost", "bmoremedtech-local", "bmoremedtech-local-gateway", "local-orgportal"]
    if crt.exists() and key.exists():
        cert_text = subprocess.run(
            ["openssl", "x509", "-in", str(crt), "-noout", "-text"],
            check=False,
            capture_output=True,
            text=True,
        ).stdout
        if all(f"DNS:{name}" in cert_text for name in required_names) and "IP Address:192.168.50.141" in cert_text:
            return

    local_certs_dir.mkdir(parents=True, exist_ok=True)
    openssl_config = local_certs_dir / "localhost-openssl.cnf"
    alt_names = "\n".join(f"DNS.{index} = {name}" for index, name in enumerate(required_names, start=1))
    openssl_config.write_text(
        textwrap.dedent(
            f"""
            [req]
            default_bits = 2048
            prompt = no
            default_md = sha256
            x509_extensions = v3_req
            distinguished_name = dn

            [dn]
            CN = localhost

            [v3_req]
            subjectAltName = @alt_names

            [alt_names]
            {alt_names}
            IP.1 = 127.0.0.1
            IP.2 = 192.168.50.141
            """
        ).strip()
        + "\n",
        encoding="utf-8",
    )
    subprocess.check_call(
        [
            "openssl",
            "req",
            "-x509",
            "-nodes",
            "-days",
            "365",
            "-newkey",
            "rsa:2048",
            "-keyout",
            str(key),
            "-out",
            str(crt),
            "-config",
            str(openssl_config),
            "-extensions",
            "v3_req",
        ]
    )
    crt.chmod(0o644)
    key.chmod(0o600)


def _write_local_gateway_config(
    dev_name: str,
    org_worker_name: str,
    pidp_dev_name: str,
    gateway_port: str,
    worker_port: str,
) -> None:
    local_dir.mkdir(parents=True, exist_ok=True)
    local_nginx_conf.write_text(
        textwrap.dedent(
            f"""
            events {{}}

            http {{
              map $http_upgrade $connection_upgrade {{
                default upgrade;
                '' close;
              }}
              server {{
                listen 8443 ssl;
                server_name localhost portal.localhost local-orgportal bmoremedtech-local bmoremedtech-local-gateway;

                ssl_certificate /certs/localhost.crt;
                ssl_certificate_key /certs/localhost.key;

                proxy_http_version 1.1;
                proxy_set_header Host $host;
                proxy_set_header X-Forwarded-Proto https;
                proxy_set_header X-Forwarded-Host $http_host;
                proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

                location = /services {{ return 302 /services/; }}
                location ^~ /services/ {{
                  resolver 127.0.0.11 ipv6=off valid=10s;
                  set $service_directory local-service-directory:8080;
                  rewrite ^/services/(.*)$ /$1 break;
                  proxy_pass http://$service_directory;
                }}

                location /api/org/ {{
                  proxy_set_header X-Forwarded-Host {os.getenv("ORGPORTAL_LOCAL_SITE_HOST", "localhost")};
                  rewrite ^/api/org/?(.*)$ /$1 break;
                  proxy_pass http://{org_worker_name}:{worker_port};
                }}

                location /api/chat/ {{
                  resolver 127.0.0.11 ipv6=off valid=10s;
                  set $chat_upstream {org_worker_name.removesuffix('community-api')}chat-api:8003;
                  rewrite ^/api/chat/?(.*)$ /$1 break;
                  proxy_set_header Upgrade $http_upgrade;
                  proxy_set_header Connection $connection_upgrade;
                  proxy_read_timeout 1h;
                  proxy_send_timeout 1h;
                  proxy_pass http://$chat_upstream;
                }}

                location ~ ^/pidp/(?:auth/(?:sso/(?:start|finish|complete|client)|session(?:-token|/logout)?|me|public/users)|health)$ {{
                  rewrite ^/pidp/?(.*)$ /$1 break;
                  proxy_set_header Host $http_host;
                  proxy_set_header X-Forwarded-Host $http_host;
                  proxy_set_header X-Forwarded-Proto https;
                  proxy_set_header X-Forwarded-Prefix "";
                  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
                  proxy_set_header Origin $http_origin;
                  proxy_set_header Referer $http_referer;
                  proxy_pass http://{pidp_dev_name}:8000;
                }}

                location /pidp/ {{
                  return 303 {local_identity_base('https://localhost:' + str(gateway_port))}$request_uri;
                }}

                location / {{
                  resolver 127.0.0.11 ipv6=off valid=10s;
                  set $portal_upstream {dev_name}:5173;
                  proxy_set_header Host $host;
                  proxy_set_header Upgrade $http_upgrade;
                  proxy_set_header Connection $connection_upgrade;
                  proxy_read_timeout 1h;
                  proxy_send_timeout 1h;
                  proxy_buffering off;
                  add_header Cache-Control "no-store" always;
                  proxy_pass http://$portal_upstream;
                }}
              }}
              server {{
                listen 8443 ssl;
                server_name id.localhost;
                ssl_certificate /certs/localhost.crt;
                ssl_certificate_key /certs/localhost.key;
                location ~ ^/pidp/(.*)$ {{ return 303 /$1$is_args$args; }}
                location / {{
                  proxy_http_version 1.1;
                  proxy_set_header Host $http_host;
                  proxy_set_header X-Forwarded-Proto https;
                  proxy_set_header X-Forwarded-Host "";
                  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
                  proxy_pass http://{pidp_dev_name}:8000;
                }}
              }}
            }}
            """
        ).lstrip(),
        encoding="utf-8",
    )


def _start_local_gateway(
    prefix: str,
    network_name: str,
    dev_name: str,
    org_worker_name: str,
    pidp_dev_name: str,
    worker_port: str,
) -> str:
    gateway_name = service_name(prefix, "local-gateway")
    gateway_port = (os.getenv("ORGPORTAL_LOCAL_GATEWAY_PORT") or DEFAULT_LOCAL_GATEWAY_PORT).strip()
    _ensure_local_tls_certificates()
    _write_local_gateway_config(dev_name, org_worker_name, pidp_dev_name, gateway_port, worker_port)

    try:
        container = docker_utils.DOCKER_CLIENT.containers.get(gateway_name)
        container.stop()
        container.remove(force=True)
    except Exception:
        pass

    _run_tenant_container(
        {
            "image": os.getenv("ORGPORTAL_LOCAL_GATEWAY_IMAGE", "nginx:alpine"),
            "name": gateway_name,
            "network": network_name,
            "restart_policy": {"Name": "always"},
            "detach": True,
            "volumes": {
                str(local_nginx_conf): {"bind": "/etc/nginx/nginx.conf", "mode": "ro"},
                str(local_certs_dir): {"bind": "/certs", "mode": "ro"},
            },
            "ports": {"8443/tcp": (os.getenv("ORGPORTAL_LOCAL_BIND_ADDRESS", "127.0.0.1"), int(gateway_port))},
        }
    )
    docker_utils.wait_for_port(gateway_name, 8443, network_name, retries=30, delay=2)
    return os.getenv("ORGPORTAL_LOCAL_PUBLIC_BASE_URL", f"https://localhost:{gateway_port}")


def _local_preview_origins():
    from urllib.parse import urlsplit
    result = []
    for value in os.getenv("ORGPORTAL_LOCAL_PREVIEW_ORIGINS", "").split(","):
        value = value.strip()
        if not value:
            continue
        parsed = urlsplit(value)
        if (parsed.scheme != "https" or parsed.hostname not in {"localhost", "127.0.0.1", "::1"}
                or parsed.username or parsed.password or not parsed.port
                or value != f"{parsed.scheme}://{parsed.netloc}"):
            raise RuntimeError("Local preview SSO requires an exact HTTPS loopback origin with a port.")
        if value not in result:
            result.append(value)
    return result


def _start_pidp_if_available(prefix: str, network_name: str, gateway_base: str) -> bool:
    if not _env_truthy("ORGPORTAL_START_PIDP", default=True):
        print("Skipping PIdP startup because ORGPORTAL_START_PIDP is disabled")
        return False
    if not (pidp_dir / "run.py").exists():
        print(f"Skipping PIdP startup; sibling checkout not found at {pidp_dir}")
        return False

    selected_env_path = _apply_pidp_secret_defaults()
    pidp_editme = _load_pidp_editme()
    db_name = service_name(prefix, "pidpdb")
    db_user = getattr(pidp_editme, "PIDP_POSTGRES_USER", "PIdP")
    db_password = getattr(pidp_editme, "PIDP_POSTGRES_PASSWORD", "changeme")
    db_url = f"postgresql+asyncpg://{db_user}:{db_password}@{db_name}:5432/PIdP"
    gateway_port = gateway_base.rsplit(":", 1)[-1]
    allowed_origins = [f"https://{host}:{gateway_port}" for host in LOCAL_GATEWAY_ALIASES]
    allowed_origins.extend([f"http://localhost:{gateway_port}", f"http://127.0.0.1:{gateway_port}", gateway_base, gateway_base.replace("localhost", "127.0.0.1")])
    allowed_origins.extend(_local_preview_origins())
    _set_env_default("PIDP_DEV_PUBLIC_BASE_URL", local_identity_base(gateway_base) + "/")
    _merge_csv_env_default("PIDP_DEV_ALLOWED_ORIGINS", allowed_origins)
    _merge_csv_env_default("PIDP_ALLOWED_ORIGINS", allowed_origins)

    pidp_db = {
        "image": "postgres:15-alpine",
        "detach": True,
        "name": db_name,
        "network": network_name,
        "restart_policy": {"Name": "always"},
        "user": "postgres",
        "environment": {
            "POSTGRES_PASSWORD": db_password,
            "POSTGRES_USER": db_user,
            "POSTGRES_DB": "PIdP",
        },
        "volumes": {
            prefix + "PIdP_POSTGRES": {"bind": "/var/lib/postgresql/data", "mode": "rw"}
        },
        "healthcheck": {
            "test": ["CMD-SHELL", "pg_isready"],
            "interval": 5000000000,
            "timeout": 5000000000,
            "retries": 10,
        },
    }
    pidp_dev = {
        "image": os.getenv("PIDP_DEV_RUNTIME_IMAGE", "python:3.11-slim"),
        "name": service_name(prefix, "pidp-dev"),
        "volumes": {
            str(pidp_dir): {"bind": container_app_dir, "mode": "rw"},
            prefix + "PIDP_DEV_VENV": {"bind": "/venv", "mode": "rw"},
            prefix + "PIDP_DEV_PIP_CACHE": {"bind": "/root/.cache/pip", "mode": "rw"},
        },
        "environment": _pidp_env(pidp_editme, db_url, gateway_base, [
            item.strip() for item in os.environ["PIDP_DEV_ALLOWED_ORIGINS"].split(",") if item.strip()
        ]),
        "network": network_name,
        "restart_policy": {"Name": "always"},
        "detach": True,
        "working_dir": "/tmp",
        "command": [
            "sh",
            "-c",
            (
                "python -m venv /venv && "
                "/venv/bin/pip install -r /app/requirements.txt && "
                "exec /venv/bin/uvicorn main:app --app-dir /app --host 0.0.0.0 --port 8000 --forwarded-allow-ips '*' --reload --reload-dir /app"
            ),
        ],
    }

    if _env_truthy("ORGPORTAL_RECREATE_PIDP", default=True):
        _remove_container(service_name(prefix, "pidp-dev"))
        _remove_container(service_name(prefix, "pidp"))
    print(f"PIdP secrets pinned from {selected_env_path}")
    _run_tenant_container(pidp_db)
    docker_utils.wait_for_db(network_name, db_url=db_url, db_user=db_user)
    _run_tenant_container(pidp_dev)
    return True


def _ensure_prod_image_available(requested_image: str, pidp_base_url: str, pidp_app_slug: str) -> tuple[str, str]:
    return docker_utils.ensure_image(requested_image), 'lan-first'


def _configure_local_newsletters(prefix: str) -> Path:
    """Persist a deployment identity and local capability, never production secrets."""
    import json
    import uuid

    local_dir.mkdir(parents=True, exist_ok=True)
    path = local_dir / f"{prefix}newsletter-storage.json"
    if path.exists():
        config = json.loads(path.read_text())
    else:
        config = {"datasetId": str(uuid.uuid4()), "token": secrets.token_urlsafe(48)}
        path.write_text(json.dumps(config) + "\n")
    path.chmod(0o600)
    selected = {
        "LOCAL_NEWSLETTER_WRITES": "true" if _env_truthy("ORGPORTAL_LOCAL_NEWSLETTER_WRITES", default=True) else "false",
        "LOCAL_NEWSLETTER_DATASET": config["datasetId"],
        "LOCAL_NEWSLETTER_TOKEN": config["token"],
    }
    # Wrangler reads these as local secrets; deploy never uploads .dev.vars.
    vars_path = local_dir / f"{prefix}newsletter.dev.vars"
    base_vars_path = org_worker_dir / ".dev.vars"
    lines = base_vars_path.read_text().splitlines() if base_vars_path.exists() else []
    qcash_vars_path = local_dir / f"{prefix}qcash.dev.vars"
    if qcash_vars_path.exists():
        for line in qcash_vars_path.read_text().splitlines():
            key, separator, value = line.partition("=")
            if separator and key in {"ENV", "QCASH_CHAIN_ID", "QCASH_GATEWAY_URL", "QCASH_GATEWAY_TOKEN"}:
                selected[key] = value
    lines = [line for line in lines if line.split("=", 1)[0].strip() not in selected]
    lines.extend(f"{key}={value}" for key, value in selected.items())
    vars_path.write_text("\n".join(lines) + "\n")
    vars_path.chmod(0o600)
    print(f"Local newsletter storage: {path} (dataset {config['datasetId']})")
    return vars_path


def _service_startup_retries() -> int:
    try:
        seconds = int(os.getenv("ORGPORTAL_LOCAL_SERVICE_TIMEOUT", "900"))
    except ValueError:
        raise RuntimeError("ORGPORTAL_LOCAL_SERVICE_TIMEOUT must be an integer in 30..3600 seconds") from None
    if not 30 <= seconds <= 3600:
        raise RuntimeError("ORGPORTAL_LOCAL_SERVICE_TIMEOUT must be in 30..3600 seconds")
    return (seconds + 1) // 2


def run_release(action: str, target: str = "all", checkout=None) -> int:
    root = Path(checkout or current_dir).resolve()
    image = (root / "cloudflare" / "release-image.txt").read_text().strip()
    cache = Path(os.getenv("ORGPORTAL_RELEASE_CACHE", str(local_dir / "release-container"))).resolve()
    common_git = subprocess.check_output(
        ["git", "-C", str(root), "rev-parse", "--path-format=absolute", "--git-common-dir"], text=True
    ).strip()
    image = docker_utils.ensure_image(image)
    command = ["docker", "run", "--pull=never", "--rm", "--init", "--user", f"{os.getuid()}:{os.getgid()}", "--workdir", str(root)]
    for source, destination in [(root, root), (common_git, common_git)]:
        command += ["--mount", f"type=bind,src={source},dst={destination}"]
    for package in ("web", "org-worker", "chat-worker", "npm", "wrangler"):
        source = cache / package
        source.mkdir(parents=True, exist_ok=True)
        destination = root / package / "node_modules" if package in ("web", "org-worker", "chat-worker") else Path("/tmp") / ("npm-cache" if package == "npm" else "wrangler-config")
        command += ["--mount", f"type=bind,src={source},dst={destination}"]
    for value in ("npm_config_cache=/tmp/npm-cache", "XDG_CONFIG_HOME=/tmp/wrangler-config", "CI=true", "WRANGLER_SEND_METRICS=false", "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN", "ORGPORTAL_REFRESH_ECOSYSTEM", "ORGPORTAL_ECOSYSTEM_CACHE_MAX_AGE_SECONDS", "ORGPORTAL_RELEASE_FRESH_CHECKS", "ORGPORTAL_ECOSYSTEM_QUERY_SNAPSHOT", "ORGPORTAL_ECOSYSTEM_QUERY_SHA256"):
        command += ["--env", value]
    return subprocess.call(command + [image, "bash", "cloudflare/release-container.sh", action, target])


def run(prefix: str, network_name: str) -> None:
    startup_retries = _service_startup_retries()
    if _env_truthy("ORGPORTAL_JOURNAL_AUTO_SYNC", default=True):
        result = subprocess.run([sys.executable, str(current_dir / "scripts/setup-journal-sync.py")])
        if result.returncode:
            print("Local journal timer was not enabled; see the setup error above. Portal startup continues.")
    docker_utils.ensure_network(network_name)
    local_newsletter_vars_path = _configure_local_newsletters(prefix)

    gateway_port = (os.getenv("ORGPORTAL_LOCAL_GATEWAY_PORT") or DEFAULT_LOCAL_GATEWAY_PORT).strip()
    worker_port = (os.getenv("ORGPORTAL_WORKER_PORT") or DEFAULT_WORKER_PORT).strip()
    gateway_base = (os.getenv("ORGPORTAL_LOCAL_PUBLIC_BASE_URL") or f"https://localhost:{gateway_port}").rstrip("/")
    _set_env_default("ORGPORTAL_DEV_PUBLIC_BASE_URL", gateway_base)
    _set_env_default("ORGPORTAL_DEV_PIDP_BASE_URL", "/pidp")
    _set_env_default("ORGPORTAL_ORG_API_BASE", f"http://{service_name(prefix, 'org')}:{worker_port}")

    prod_base = os.getenv("ORGPORTAL_PROD_PUBLIC_BASE_URL")
    dev_base = os.getenv("ORGPORTAL_DEV_PUBLIC_BASE_URL") or _derive_dev_base(prod_base)
    prod_host = _host_from_base(prod_base)
    dev_host = _host_from_base(dev_base) or prod_host
    prod_pidp_base_url = (
        os.getenv("ORGPORTAL_PROD_PIDP_BASE_URL")
        or os.getenv("ORGPORTAL_PIDP_BASE_URL")
        or _default_pidp_base(prod_host, dev=False)
    ).rstrip("/")
    dev_pidp_base_url = (
        os.getenv("ORGPORTAL_DEV_PIDP_BASE_URL")
        or _default_pidp_base(dev_host or prod_host, dev=True)
    ).rstrip("/")
    prod_pidp_app_slug = (
        os.getenv("ORGPORTAL_PROD_PIDP_APP_SLUG")
        or os.getenv("ORGPORTAL_PIDP_APP_SLUG")
        or "orgportal"
    ).strip()
    dev_pidp_app_slug = (os.getenv("ORGPORTAL_DEV_PIDP_APP_SLUG") or prod_pidp_app_slug).strip()
    _set_env_default("ORGPORTAL_DEV_PIDP_APP_SLUG", dev_pidp_app_slug)

    prod_name = service_name(prefix, "portal")
    dev_name = service_name(prefix, "portal-dev")
    org_worker_name = service_name(prefix, "org")
    pidp_dev_name = service_name(prefix, "pidp-dev")
    prod_image = _resolve_prod_image()
    start_prod = _env_truthy("ORGPORTAL_START_PROD", default=DEFAULT_START_PROD)
    data_source = (os.getenv("ORGPORTAL_DATA_SOURCE") or DEFAULT_DATA_SOURCE).strip() or DEFAULT_DATA_SOURCE
    replica_source = os.getenv("ORGPORTAL_ORGANIZATION_REPLICA_SOURCE", "https://lifetech.fyi/api/org/api/network/replication/snapshot").strip()
    replica_interval = os.getenv("ORGPORTAL_ORGANIZATION_REPLICA_INTERVAL_SECONDS", "300")
    if replica_source:
        replica_seconds = int(replica_interval)
        if not 60 <= replica_seconds <= 86400:
            raise ValueError("Organization replica interval must be 60..86400 seconds")
    replica_vars = (
        f" --var {shlex.quote('ORGANIZATION_REPLICA_SOURCE:' + replica_source)}"
        f" --var {shlex.quote('ORGANIZATION_REPLICA_INTERVAL_SECONDS:' + replica_interval)}"
    ) if replica_source else ""
    org_api_base = os.getenv("ORGPORTAL_ORG_API_BASE", f"http://{org_worker_name}:8001")

    prod = {
        "image": prod_image,
        "name": prod_name,
        "network": network_name,
        "restart_policy": {"Name": "always"},
        "detach": True,
        "environment": {
            "BACKEND_IMAGE_RUNNING": prod_image,
            "PORTAL_PUBLIC_HOST": prod_host or "",
            "PORT": "8080",
            "ORGPORTAL_ORG_API_BASE": org_api_base,
        },
    }

    org_worker = {
        "image": os.getenv("ORGPORTAL_WORKER_IMAGE", DEFAULT_WORKER_IMAGE),
        "name": org_worker_name,
        "network": network_name,
        "restart_policy": {"Name": "always"},
        "detach": True,
        "working_dir": container_app_dir,
        "volumes": {
            str(org_worker_dir): {"bind": container_app_dir, "mode": "rw"},
            str(current_dir / "docs"): {"bind": "/docs", "mode": "ro"},
            str(local_newsletter_vars_path): {"bind": "/app/.dev.vars", "mode": "ro"},
            str(current_dir / "shared"): {"bind": "/shared", "mode": "ro"},
            prefix + "ORGPORTAL_ORG_WORKER_NPM_CACHE": {"bind": "/root/.npm", "mode": "rw"},
            prefix + "ORGPORTAL_ORG_WORKER_NODE_MODULES": {
                "bind": "/app/node_modules",
                "mode": "rw",
            },
            prefix + "ORGPORTAL_ORG_WORKER_WRANGLER": {
                "bind": "/app/.wrangler",
                "mode": "rw",
            },
        },
        "environment": {
            "NODE_ENV": "development",
            "PIDP_BASE_URL": (
                os.getenv("ORGPORTAL_WORKER_PIDP_BASE_URL")
                or f"http://{pidp_dev_name}:8000"
            ),
            "PUBLIC_PORTAL_BASE_URL": _normalize_public_base(dev_base) or "http://localhost:5173/",
            "EMAIL_SENDING_ENABLED": os.getenv("ORGPORTAL_LOCAL_EMAIL_SENDING_ENABLED", "false"),
            "EMAIL_ALLOWED_SENDERS": os.getenv("ORGPORTAL_LOCAL_EMAIL_ALLOWED_SENDERS", "dev@example.test"),
            "EMAIL_DAILY_LIMIT": os.getenv("ORGPORTAL_LOCAL_EMAIL_DAILY_LIMIT", "25"),
            "ADMIN_EMAILS": os.getenv("ORGPORTAL_LOCAL_ADMIN_EMAILS", ""),
            "ADMIN_USER_IDS": os.getenv("ORGPORTAL_LOCAL_ADMIN_USER_IDS", ""),
        },
        "command": [
            "sh",
            "-c",
            (
                "node scripts/write-local-ca-bundle.cjs && "
                "export NODE_EXTRA_CA_CERTS=/tmp/orgportal-ca.pem && "
                "npm ci --prefer-offline --no-audit --no-fund && "
                "npm run build:metadata && "
                "npm run db:migrate:local && "
                f"npx wrangler dev --local --test-scheduled --ip 0.0.0.0 --port {worker_port} "
                f"--var {shlex.quote('PIDP_BASE_URL:' + (os.getenv('ORGPORTAL_WORKER_PIDP_BASE_URL') or f'http://{pidp_dev_name}:8000'))} "
                f"--var {shlex.quote('PUBLIC_PORTAL_BASE_URL:' + gateway_base)} "
                f"--var {shlex.quote('CHAT_API_ORIGIN:http://' + service_name(prefix, 'chat') + ':8003')}"
                + replica_vars
            ),
        ],
    }

    chat_worker_name = service_name(prefix, "chat")
    chat_api_base = f"http://{chat_worker_name}:8003"
    chat_worker = {
        "image": os.getenv("ORGPORTAL_WORKER_IMAGE", DEFAULT_WORKER_IMAGE),
        "name": chat_worker_name,
        "network": network_name,
        "restart_policy": {"Name": "always"},
        "detach": True,
        "working_dir": container_app_dir,
        "volumes": {
            str(chat_worker_dir): {"bind": container_app_dir, "mode": "rw"},
            str(current_dir / "shared"): {"bind": "/shared", "mode": "ro"},
            prefix + "ORGPORTAL_CHAT_WORKER_NPM_CACHE": {"bind": "/root/.npm", "mode": "rw"},
            prefix + "ORGPORTAL_CHAT_WORKER_NODE_MODULES": {"bind": "/app/node_modules", "mode": "rw"},
            # Shared local storage lets chat resolve contacts from the org database.
            prefix + "ORGPORTAL_ORG_WORKER_WRANGLER": {"bind": "/app/.wrangler", "mode": "rw"},
        },
        "command": ["sh", "-c", (
            "npm ci --prefer-offline --no-audit --no-fund && npm run db:migrate:local && "
            "npx wrangler dev --local --ip 0.0.0.0 --port 8003 "
            f"--var {shlex.quote('PIDP_BASE_URL:' + (os.getenv('ORGPORTAL_WORKER_PIDP_BASE_URL') or f'http://{pidp_dev_name}:8000'))} "
            f"--var {shlex.quote('PUBLIC_PORTAL_BASE_URL:' + gateway_base)} "
            f"--var {shlex.quote('CHAT_ALLOWED_ORIGINS:' + gateway_base)}"
        )],
    }

    dev = {
        "image": os.getenv("ORGPORTAL_DEV_IMAGE", DEFAULT_DEV_IMAGE),
        "name": dev_name,
        "network": network_name,
        "restart_policy": {"Name": "always"},
        "detach": True,
        "working_dir": container_app_dir,
        "volumes": {
            str(web_dir): {"bind": container_app_dir, "mode": "rw"},
            str(current_dir / "shared"): {"bind": "/shared", "mode": "ro"},
            prefix + "ORGPORTAL_DEV_NPM_CACHE": {"bind": "/root/.npm", "mode": "rw"},
            prefix + "ORGPORTAL_DEV_NODE_MODULES": {
                "bind": "/app/node_modules",
                "mode": "rw",
            },
        },
        "environment": {
            "NODE_ENV": "development",
            "CHOKIDAR_USEPOLLING": os.getenv("ORGPORTAL_DEV_CHOKIDAR_USEPOLLING", "1"),
            "CHOKIDAR_INTERVAL": os.getenv("ORGPORTAL_DEV_CHOKIDAR_INTERVAL", "200"),
            "WATCHPACK_POLLING": os.getenv("ORGPORTAL_DEV_WATCHPACK_POLLING", "true"),
            "VITE_PIDP_BASE_URL": dev_pidp_base_url,
            "VITE_PIDP_APP_SLUG": dev_pidp_app_slug,
            "VITE_DATA_SOURCE": data_source,
            "VITE_PUBLIC_BASE": "/",
            "VITE_ALLOWED_HOSTS": ",".join([h for h in [dev_host, prod_host, "localhost", dev_name] if h]),
            "ORG_API_ORIGIN": org_api_base,
            "CHAT_API_ORIGIN": chat_api_base,
        },
        "command": [
            "sh",
            "-c",
            (
                "npm ci --prefer-offline --no-audit --no-fund && "
                "npm run dev -- --host 0.0.0.0 --port 5173 --strictPort"
            ),
        ],
    }

    for name in (prod_name, dev_name, org_worker_name, chat_worker_name):
        try:
            container = docker_utils.DOCKER_CLIENT.containers.get(name)
            container.stop()
            container.remove(force=True)
        except Exception:
            pass

    print(f"Portal prod base: {_normalize_public_base(prod_base) or 'unchanged'}")
    print(f"Portal dev base: {_normalize_public_base(dev_base) or 'unchanged'}")
    print(f"Portal prod PIdP base: {prod_pidp_base_url}")
    print(f"Portal dev PIdP base: {dev_pidp_base_url}")
    print(f"Portal prod PIdP app slug: {prod_pidp_app_slug}")
    print(f"Portal dev PIdP app slug: {dev_pidp_app_slug}")
    print(f"Portal org API base: {org_api_base}")
    if start_prod:
        resolved_prod_image, image_source = _ensure_prod_image_available(
            prod_image,
            prod_pidp_base_url,
            prod_pidp_app_slug,
        )
        print(f"Using portal prod image: {resolved_prod_image} ({image_source})")
        prod["image"] = resolved_prod_image
        prod["environment"]["BACKEND_IMAGE_RUNNING"] = resolved_prod_image
    else:
        print("Skipping portal prod container because ORGPORTAL_START_PROD is disabled")

    started_pidp = _start_pidp_if_available(prefix, network_name, gateway_base)
    if started_pidp:
        docker_utils.wait_for_port(pidp_dev_name, 8000, network_name, retries=startup_retries, delay=2)
        _wait_for_http(f"http://{pidp_dev_name}:8000/health", network_name, retries=startup_retries, delay=2)
        subprocess.check_call(["docker", "exec", pidp_dev_name, "/venv/bin/python", "/app/scripts/register_local_portal.py"])

    _run_tenant_container(org_worker)
    _run_tenant_container(chat_worker)
    docker_utils.wait_for_port(chat_worker_name, 8003, network_name, retries=startup_retries, delay=2)
    _run_tenant_container(dev)
    docker_utils.wait_for_port(org_worker_name, int(worker_port), network_name, retries=startup_retries, delay=2)
    _wait_for_http(f"http://{org_worker_name}:{worker_port}/health", network_name, retries=startup_retries, delay=2)
    if replica_source:
        _run_tenant_container({
            "image": "python:3.12-alpine", "name": service_name(prefix, "org-replication"),
            "network": network_name, "restart_policy": {"Name": "always"}, "detach": True,
            "environment": {"REPLICA_TRIGGER": f"http://{org_worker_name}:{worker_port}/__scheduled", "REPLICA_INTERVAL": replica_interval},
            "volumes": {str(org_worker_dir / "scripts" / "poll-organization-replica.py"): {"bind": "/poll.py", "mode": "ro"}},
            "command": ["python", "-u", "/poll.py"],
        })
    else:
        _remove_container(service_name(prefix, "org-replication"))
    if start_prod:
        _run_tenant_container(prod)
        docker_utils.wait_for_port(prod_name, 8080, network_name, retries=startup_retries, delay=2)
        _wait_for_http(f"http://{prod_name}:8080/", network_name, retries=startup_retries, delay=2)
    docker_utils.wait_for_port(dev_name, 5173, network_name, retries=startup_retries, delay=2)
    _wait_for_http(f"http://{dev_name}:5173/availability", network_name, retries=startup_retries, delay=2)
    if _env_truthy("ORGPORTAL_START_LOCAL_GATEWAY", default=True):
        local_url = _start_local_gateway(prefix, network_name, dev_name, org_worker_name, pidp_dev_name, worker_port)
        paths = ['/availability', '/api/org/health', '/api/chat/health']
        if started_pidp:
            paths.append('/pidp/health')
        for path in paths:
            _wait_for_http(f"https://{service_name(prefix, 'local-gateway')}:8443{path}", network_name, retries=30, delay=2, expect_status=200, host_header=f'localhost:{gateway_port}')
        print(f"Local portal gateway: {local_url}/availability")
    else:
        print("Skipping local HTTPS gateway because ORGPORTAL_START_LOCAL_GATEWAY is disabled")


if __name__ == "__main__":
    if len(sys.argv) >= 3:
        prefix = sys.argv[1]
        network_name = sys.argv[2]
    else:
        prefix = ""
        network_name = "arkavo"
    run(prefix, network_name)
