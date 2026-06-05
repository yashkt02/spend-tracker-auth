# PowerShell Database Export Script
# Exports all databases from spend_tracker application for Windows

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = "./backups/$timestamp"
$mysqlHost = $env:MYSQL_HOST -or "localhost"
$mysqlPort = $env:MYSQL_PORT -or "3307"
$mysqlUser = $env:MYSQL_USER -or "root"
$mysqlPassword = $env:MYSQL_PASSWORD -or "yash"

# Create backup directory
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

Write-Host "Starting database export at $timestamp"
Write-Host "Target directory: $backupDir"

function Export-Database {
    param(
        [string]$DatabaseName,
        [string]$OutputFile
    )
    
    Write-Host "Exporting $DatabaseName database..."
    
    $cmd = @(
        "mysqldump",
        "-h", $mysqlHost,
        "-P", $mysqlPort,
        "-u", $mysqlUser,
        "-p$mysqlPassword",
        "--single-transaction",
        "--quick",
        "--lock-tables=false",
        $DatabaseName
    ) -join " "
    
    Invoke-Expression "$cmd > '$OutputFile'"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Successfully exported $DatabaseName to $OutputFile"
        return $true
    } else {
        Write-Host "✗ Failed to export $DatabaseName"
        return $false
    }
}

# Export databases
$databases = @{
    "spend_tracker" = "$backupDir/spend_tracker_backup.sql"
    "userservice" = "$backupDir/userservice_backup.sql"
    "expense_service" = "$backupDir/expense_service_backup.sql"
}

foreach ($db in $databases.GetEnumerator()) {
    Export-Database -DatabaseName $db.Key -OutputFile $db.Value
}

# Create combined backup
Write-Host "Creating combined backup..."
Get-Content @($databases.Values) | Out-File -FilePath "$backupDir/full_backup_$timestamp.sql"

# Compress backups
Write-Host "Compressing backups..."
$zipPath = "$backupDir/backup_$timestamp.zip"
Compress-Archive -Path "$backupDir/*.sql" -DestinationPath $zipPath -Force
Get-Item "$backupDir/*.sql" | Remove-Item

# Display results
Write-Host "`nBackup complete!"
Write-Host "`nBackup files:"
Get-Item $backupDir | Select-Object -ExpandProperty FullName

$backupSize = (Get-ChildItem -Path $backupDir -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB
Write-Host "Total backup size: $([math]::Round($backupSize, 2)) MB"
Write-Host "Location: $(Get-Item $backupDir).FullName"
Write-Host "Compressed file: $(Split-Path $zipPath -Leaf)"
