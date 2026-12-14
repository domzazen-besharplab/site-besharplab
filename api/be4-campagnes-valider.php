<?php
/* Miroir Be#flair — validation humaine d'une lettre (protocole /api/be4-campagnes/valider). */
$f = __DIR__ . '/be4-campagnes.json';
function lire() { global $f; if (is_file($f)) { $d = json_decode(file_get_contents($f), true); if (is_array($d)) return $d; } return []; }
function sauve($items) { global $f; file_put_contents($f, json_encode($items), LOCK_EX); }
function rep($code, $o) { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode($o); exit; }
$d = json_decode(file_get_contents('php://input'), true);
if (!is_array($d)) rep(400, ['ok' => false, 'erreur' => 'corps illisible']);
$cid = intval($d['id'] ?? 0); $index = intval($d['index'] ?? -1);
$valide_par = mb_substr(trim(strval($d['valide_par'] ?? 'référent emploi')), 0, 80);
$items = lire();
$camp = null; foreach ($items as $c) if (intval($c['id'] ?? 0) === $cid) { $camp =& $items[key($items)]; break; }
// recherche explicite
$pos = -1; foreach ($items as $i => $c) if (intval($c['id'] ?? 0) === $cid) { $pos = $i; break; }
if ($pos < 0) rep(404, ['ok' => false, 'erreur' => 'campagne inconnue']);
$camp =& $items[$pos];
if ($index < 0) {
  foreach ($camp['cibles'] as $i2 => $c2) { $camp['cibles'][$i2]['statut'] = 'envoyee'; $camp['cibles'][$i2]['valide_par'] = $valide_par; $camp['cibles'][$i2]['valide_le'] = date('Y-m-d\TH:i:s'); }
} elseif ($index >= 0 && $index < count($camp['cibles'])) {
  $camp['cibles'][$index]['statut'] = 'envoyee'; $camp['cibles'][$index]['valide_par'] = $valide_par; $camp['cibles'][$index]['valide_le'] = date('Y-m-d\TH:i:s');
} else rep(400, ['ok' => false, 'erreur' => 'index hors limites']);
sauve($items); rep(200, ['ok' => true, 'campagne' => $camp]);
