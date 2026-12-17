<?php
// Abre a conexão com o PostgreSQL e define como a API responde.
require __DIR__ . '/config.php';

// Envia uma resposta em JSON e encerra o script.
function responder($dados, $status = 200) {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode($dados, JSON_UNESCAPED_UNICODE);
  exit;
}

try {
  $pdo = new PDO("pgsql:host=$DB_HOST;dbname=$DB_NOME", $DB_USUARIO, $DB_SENHA, [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,  // erros viram exceções
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,        // linhas como ['coluna' => valor]
  ]);
} catch (PDOException $e) {
  error_log($e->getMessage());  // o detalhe do erro fica só no log do servidor
  responder(['ok' => false, 'erro' => 'Não foi possível conectar ao banco de dados'], 500);
}
