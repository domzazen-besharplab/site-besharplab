<?php
/* ================================================================
   Miroir réservé Be#reuse — sauvegarde des fiches CRM
   Reproduit le protocole POST /save?app=X&dev=Y du serveur Be#apps :
   corps JSON (objet), stockage dans donnees/X-Y.json, rotation de
   sécurité (10 générations horodatées), plafond 20 Mo, noms filtrés.
   ================================================================ */
$OK = '/^[A-Za-z0-9_-]{1,40}$/';
$app = $_GET['app'] ?? ''; $dev = $_GET['dev'] ?? '';
if (!preg_match($OK, $app) || !preg_match($OK, $dev)) { http_response_code(400); exit; }
$body = file_get_contents('php://input');
if (strlen($body) > 20 * 1024 * 1024) { http_response_code(413); exit; }
$d = json_decode($body, true);
if (!is_array($d)) { http_response_code(400); exit; }
$racine = $_SERVER['DOCUMENT_ROOT'] . '/donnees';
if (!is_dir($racine)) { mkdir($racine, 0755, true); }
$dest = $racine . '/' . $app . '-' . $dev . '.json';
/* rotation : garder 10 générations horodatées avant d'écraser */
if (is_file($dest)) {
  $bdir = $racine . '/versions';
  if (!is_dir($bdir)) { mkdir($bdir, 0755, true); }
  $gen = $bdir . '/' . $app . '-' . $dev . '.' . date('Ymd-His') . '-' . sprintf('%03d', (int)(microtime(true) * 1000) % 1000) . '.json';
  @copy($dest, $gen);
  $gens = array_values(array_filter(scandir($bdir) ?: [], function ($g) use ($app, $dev) { return strpos($g, $app . '-' . $dev . '.') === 0 && substr($g, -5) === '.json'; }));
  sort($gens);
  while (count($gens) > 10) { $old = array_shift($gens); @unlink($bdir . '/' . $old); }
}
file_put_contents($dest, $body, LOCK_EX);
header('Content-Type: application/json; charset=utf-8');
echo json_encode(['ok' => true, 'octets' => strlen($body)]);
