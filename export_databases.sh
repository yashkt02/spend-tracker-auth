#!/bin/bash
# Database Export and Backup Script
# Exports all databases from spend_tracker application

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="./backups/$TIMESTAMP"
MYSQL_HOST="${MYSQL_HOST:-localhost}"
MYSQL_PORT="${MYSQL_PORT:-3307}"
MYSQL_USER="${MYSQL_USER:-root}"
MYSQL_PASSWORD="${MYSQL_PASSWORD:-yash}"

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo "Starting database export at $TIMESTAMP"
echo "Target directory: $BACKUP_DIR"

# Export spend_tracker database
echo "Exporting spend_tracker database..."
mysqldump \
    -h "$MYSQL_HOST" \
    -P "$MYSQL_PORT" \
    -u "$MYSQL_USER" \
    -p"$MYSQL_PASSWORD" \
    --single-transaction \
    --quick \
    --lock-tables=false \
    spend_tracker > "$BACKUP_DIR/spend_tracker_backup.sql"

# Export userservice database
echo "Exporting userservice database..."
mysqldump \
    -h "$MYSQL_HOST" \
    -P "$MYSQL_PORT" \
    -u "$MYSQL_USER" \
    -p"$MYSQL_PASSWORD" \
    --single-transaction \
    --quick \
    --lock-tables=false \
    userservice > "$BACKUP_DIR/userservice_backup.sql"

# Export expense_service database
echo "Exporting expense_service database..."
mysqldump \
    -h "$MYSQL_HOST" \
    -P "$MYSQL_PORT" \
    -u "$MYSQL_USER" \
    -p"$MYSQL_PASSWORD" \
    --single-transaction \
    --quick \
    --lock-tables=false \
    expense_service > "$BACKUP_DIR/expense_service_backup.sql"

# Create combined backup
echo "Creating combined backup..."
cat "$BACKUP_DIR"/*.sql > "$BACKUP_DIR/full_backup_$TIMESTAMP.sql"

# Compress backups
echo "Compressing backups..."
tar -czf "$BACKUP_DIR/backup_$TIMESTAMP.tar.gz" "$BACKUP_DIR"/*.sql
rm "$BACKUP_DIR"/*.sql

# Display results
echo "Backup complete!"
ls -lh "$BACKUP_DIR"

# Display summary
BACKUP_SIZE=$(du -sh "$BACKUP_DIR" | cut -f1)
echo "Total backup size: $BACKUP_SIZE"
echo "Location: $BACKUP_DIR"
echo "Compressed file: backup_$TIMESTAMP.tar.gz"
