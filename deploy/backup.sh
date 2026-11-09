#!/bin/sh
# Nightly backup of the database and uploaded files. Add to crontab: 0 3 * * * /var/www/brake-site/deploy/backup.sh
set -e
cd "$(dirname "$0")/.."
. ./.env 2>/dev/null || true
mkdir -p backups
STAMP=$(date +%F)
pg_dump "$DATABASE_URL" | gzip > "backups/db-$STAMP.sql.gz"
tar czf "backups/uploads-$STAMP.tar.gz" uploads 2>/dev/null || true
find backups -type f -mtime +30 -delete
