from pathlib import Path
from django.core.management.base import BaseCommand
from api.forge import build_client_blueprint_files

class Command(BaseCommand):
    help = "Generates a signed proe-nique inc client starter repository (DRF + TS + Rust)."

    def add_arguments(self, parser):
        parser.add_argument("--name", required=True, help="Client business name")
        parser.add_argument("--slug", required=True, help="Project folder slug (e.g. midlands-solar)")
        parser.add_argument("--domain", required=True, help="Client domain (e.g. midlandssolar.co.zw)")
        parser.add_argument("--plugins", default="calc,pay,chronos", help="Comma-separated plugins")
        parser.add_argument("--out", default="../generated_clients", help="Output parent directory")

    def handle(self, *args, **options):
        plugins = [p.strip() for p in options["plugins"].split(",") if p.strip()]
        sig, files = build_client_blueprint_files(
            project_name=options["name"],
            project_slug=options["slug"],
            domain=options["domain"],
            plugins=plugins,
        )
        target_dir = Path(options["out"]).resolve() / options["slug"]
        for rel_path, content in files.items():
            full_path = target_dir / rel_path
            full_path.parent.mkdir(parents=True, exist_ok=True)
            full_path.write_text(content)

        self.stdout.write(self.style.SUCCESS(
            f"✓ Forged genuine proe-nique project at {target_dir}\n  Origin Signature: {sig}"
        ))
