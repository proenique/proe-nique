#!/usr/bin/env bash
set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DB_PATH="$PROJECT_ROOT/backend/db.sqlite3"
BACKUP_DIR="$PROJECT_ROOT/backups"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
DEST_FILE="$BACKUP_DIR/proe_nique_${TIMESTAMP}.sqlite3"

if [ ! -f "$DB_PATH" ]; then
    echo "Error: Database not found at $DB_PATH"
    exit 1
fi

mkdir -p "$BACKUP_DIR"

# Safe online SQLite backup using Python standard library (zero extra RAM/tools needed)
python3 -c "
import sqlite3
src = sqlite3.connect('$DB_PATH')
dst = sqlite3.connect('$DEST_FILE')
with dst:
    src.backup(dst)
dst.close()
src.close()
"

gzip -f "$DEST_FILE"

# Keep disk usage low on older laptops by deleting backups older than 14 days
find "$BACKUP_DIR" -name "proe_nique_*.sqlite3.gz" -type f -mtime +14 -delete

echo "✓ Backup created: ${DEST_FILE}.gz ($(du -h "${DEST_FILE}.gz" | cut -f1))"
