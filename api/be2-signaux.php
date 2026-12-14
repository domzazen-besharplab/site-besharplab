<?php
/* ================================================================
   Miroir de test Be#flair — relais des signaux (carte vivante commune)
   Reproduit le protocole /api/be2-signaux du serveur Be#apps (handler.py) :
   GET ?empreinte=1 -> empreinte légère ; GET -> {signaux, labels} ;
   POST -> fusion par identifiant, la version la plus récente l'emporte.
   Stockage : fichier JSON à côté de ce script. Aucune donnée nominative
   de tierce personne : les signaux contiennent des photos et lieux
   captés par les testeurs, sous leur responsabilité (notice fournie).
   ================================================================ */
$f = __DIR__ . '/be2-signaux.json';
function lire() { global $f; if (is_file($f)) { $d = json_decode(file_get_contents($f), true); if (is_array($d)) return $d; } return ['signaux' => [], 'labels' => []]; }
function empreinte($d) { return md5(json_encode($d)); }
function avancement($s) { return (!empty($s['qualifie']) ? 2 : 0) + ((isset($s['statut']) && $s['statut'] === 'publie') ? 1 : 0); }
function version($s) { return strval($s['modifieISO'] ?? $s['dateISO'] ?? ''); }
function fusion($entrants, $existants) {
  $map = [];
  foreach ($existants as $s) if (isset($s['id'])) $map[$s['id']] = $s;
  foreach ($entrants as $s) {
    if (!isset($s['id'])) continue;
    if (!isset($map[$s['id']])) { $map[$s['id']] = $s; continue; }
    $ex = $map[$s['id']];
    $va = version($s); $vb = version($ex);
    if ($va > $vb) $map[$s['id']] = $s;
    elseif ($va === $vb && avancement($s) >= avancement($ex)) $map[$s['id']] = $s;
  }
  return array_values($map);
}
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$meth = $_SERVER['REQUEST_METHOD'];
$d = lire();
if ($meth === 'GET') {
  if (isset($_GET['empreinte'])) { echo json_encode(['ok' => true, 'empreinte' => empreinte($d)]); exit; }
  echo json_encode(['ok' => true, 'signaux' => $d['signaux'], 'labels' => $d['labels'], 'empreinte' => empreinte($d)]); exit;
}
if ($meth === 'POST') {
  $in = json_decode(file_get_contents('php://input'), true);
  if (!is_array($in)) { http_response_code(400); echo json_encode(['ok' => false, 'erreur' => 'corps illisible']); exit; }
  $d['signaux'] = fusion(isset($in['signaux']) && is_array($in['signaux']) ? $in['signaux'] : [], $d['signaux']);
  $d['labels']  = fusion(isset($in['labels'])  && is_array($in['labels'])  ? $in['labels']  : [], $d['labels']);
  file_put_contents($f, json_encode($d), LOCK_EX);
  echo json_encode(['ok' => true]); exit;
}
http_response_code(405); echo json_encode(['ok' => false]);
