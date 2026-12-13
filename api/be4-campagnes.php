<?php
/* Miroir Be#flair — dépôt des campagnes de candidature (protocole /api/be4-campagnes).
   La machine propose, un référent (humain) valide chaque lettre avant envoi. */
$f = __DIR__ . '/be4-campagnes.json';
function lire() { global $f; if (is_file($f)) { $d = json_decode(file_get_contents($f), true); if (is_array($d)) return $d; } return []; }
function sauve($items) { global $f; file_put_contents($f, json_encode($items), LOCK_EX); }
function rep($o) { header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode($o); exit; }
$meth = $_SERVER['REQUEST_METHOD'];
if ($meth === 'GET') rep(['ok' => true, 'campagnes' => lire()]);
if ($meth !== 'POST') { http_response_code(405); rep(['ok' => false]); }
$d = json_decode(file_get_contents('php://input'), true);
if (!is_array($d)) rep(['ok' => false, 'erreur' => 'corps illisible']);
$prenom = trim(strval($d['prenom'] ?? '')); $email = trim(strval($d['email'] ?? ''));
$metier = trim(strval($d['metier'] ?? '')); $cibles = $d['cibles'] ?? null;
if ($prenom === '' || strpos($email, '@') === false || $metier === '' || !is_array($cibles)) rep(['ok' => false, 'erreur' => 'prenom, email, metier et cibles requis']);
$cs = [];
foreach (array_slice($cibles, 0, 20) as $c) {
  if (!is_array($c)) continue;
  $cs[] = ['nom' => mb_substr(strval($c['nom'] ?? ''), 0, 120), 'ville' => mb_substr(strval($c['ville'] ?? ''), 0, 80),
    'cp' => mb_substr(strval($c['cp'] ?? ''), 0, 10), 'ape' => mb_substr(strval($c['ape'] ?? ''), 0, 12),
    'effectif' => mb_substr(strval($c['effectif'] ?? ''), 0, 40), 'potentiel' => intval($c['potentiel'] ?? 0), 'statut' => 'a-relire'];
}
$items = lire();
$camp = ['id' => count($items) + 1, 'prenom' => mb_substr($prenom, 0, 60), 'nom' => mb_substr(trim(strval($d['nom'] ?? '')), 0, 60),
  'email' => mb_substr($email, 0, 120), 'tel' => mb_substr(trim(strval($d['tel'] ?? '')), 0, 20),
  'metier' => mb_substr($metier, 0, 80), 'ville' => mb_substr(trim(strval($d['ville'] ?? '')), 0, 80),
  'rayon' => mb_substr(strval($d['rayon'] ?? '20'), 0, 4), 'atouts' => mb_substr(strval($d['atouts'] ?? ''), 0, 600),
  'lettre' => mb_substr(strval($d['lettre'] ?? ''), 0, 3000), 'liquidation' => !empty($d['liquidation']),
  'date' => date('Y-m-d\TH:i:s'), 'cibles' => $cs];
$items[] = $camp; sauve($items);
rep(['ok' => true, 'campagne' => $camp]);
