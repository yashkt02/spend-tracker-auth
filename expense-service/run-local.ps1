param(
    [string]$MysqlHost = "localhost",
    [string]$MysqlPort = "3307",
    [string]$MysqlDatabase = "expense_service",
    [string]$MysqlUsername = "root",
    [string]$MysqlPassword = "yash",
    [string]$KafkaBootstrapServers = "localhost:9092"
)

$env:MYSQL_HOST = $MysqlHost
$env:MYSQL_PORT = $MysqlPort
$env:MYSQL_DATABASE = $MysqlDatabase
$env:MYSQL_USERNAME = $MysqlUsername
$env:MYSQL_PASSWORD = $MysqlPassword
$env:KAFKA_BOOTSTRAP_SERVERS = $KafkaBootstrapServers

.\mvnw.cmd spring-boot:run
