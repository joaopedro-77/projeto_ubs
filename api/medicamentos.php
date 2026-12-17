<?php
// GET api/medicamentos.php
// Devolve os medicamentos ativos com a quantidade em cada UBS,
// no mesmo formato que o api/medicamentos.json da etapa 1.
require __DIR__ . '/conexao.php';

$sql = "SELECT m.id, m.nome, m.apresentacao, u.codigo, COALESCE(e.quantidade, 0) AS quantidade
        FROM medicamento m
        CROSS JOIN ubs u
        LEFT JOIN estoque e ON e.medicamento_id = m.id AND e.ubs_id = u.id
        WHERE m.ativo
        ORDER BY m.nome, u.id";

$meds = [];
foreach ($pdo->query($sql) as $linha) {
  $id = $linha['id'];
  if (!isset($meds[$id])) {
    $meds[$id] = [
      'id'    => (int) $id,
      'nome'  => $linha['nome'],
      'apres' => $linha['apresentacao'],
      'qtd'   => [],
    ];
  }
  $meds[$id]['qtd'][$linha['codigo']] = (int) $linha['quantidade'];
}

// Data da última alteração, no formato que o JavaScript entende (ex.: 2026-12-17T18:55:03Z)
$atualizado = $pdo->query(
  "SELECT to_char(MAX(atualizado_em) AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') FROM estoque"
)->fetchColumn();

responder(['ok' => true, 'atualizado' => $atualizado, 'dados' => array_values($meds)]);
