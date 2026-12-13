<?php
/* Miroir Be#flair — décision employeur (protocole /api/be4-campagnes/decision). */
$f = __DIR__ . '/be4-campagnes.json';
function lire() { global $f; if (is_file($f)) { $d = json_decode(file_get_contents($f), true); if (is_array($d)) return $d; } return []; }
function sauve($items) { global $f; file_put_contents($f, json_encode($items), LOCK_EX); }
function rep($code, $o) { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode($o); exit; }
$d = json_decode(file_get_contents('php://input'), true);
if (!is_array($d)) rep(400, ['ok' => false, 'erreur' => 'corps illisible']);
$cid = intval($d['id'] ?? 0); $index = intval($d['index'] ?? -1);
$decision = mb_substr(trim(strval($d['decision'] ?? '')), 0, 12);
if (!in_array($decision, ['acceptee', 'declinee'], true)) rep(400, ['ok' => false, 'erreur' => 'decision invalide']);
$rdv = mb_substr(trim(strval($d['rdv'] ?? '')), 0, 40);
$items = lire();
$pos = -1; foreach ($items as $i => $c) if (intval($c['id'] ?? 0) === $cid) { $pos = $i; break; }
if ($pos < 0) rep(404, ['ok' => false, 'erreur' => 'campagne inconnue']);
$camp =& $items[$pos];
if ($index < 0 || $index >= count($camp['cibles'])) rep(400, ['ok' => false, 'erreur' => 'index hors limites']);
$cible =& $camp['cibles'][$index];
if (!in_array($cible['statut'] ?? '', ['envoyee', 'acceptee', 'declinee'], true)) rep(400, ['ok' => false, 'erreur' => 'candidature pas encore envoyée par le référent']);
$cible['statut'] = $decision;
if ($rdv !== '') $cible['rdv'] = $rdv;
$cible['decide_le'] = date('Y-m-d\TH:i:s');
sauve($items); rep(200, ['ok' => true, 'campagne' => $camp]);
