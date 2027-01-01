<?php
// Privater Bereich: das Tor zu Seiten, die nur angemeldet erreichbar sind. .htaccess schickt jede Anfrage an diese Bereiche hierher:
//   /alpha/kunst/…  → tor.php?bereich=kunst&datei=…   (Hypertext der Facebook-Beiträge, privat seit 8. Dezember 2026)
// Nicht angemeldet: die Seite selbst leitet auf /privat/ zum Anmelden weiter (und danach zurück), alles andere bekommt 401.
declare(strict_types=1);
require __DIR__ . '/_zugang.php';

const BEREICHE = [
  'studio' => ['ordner' => 'alpha/lab/studio', 'adresse' => '/alpha/lab/studio/'],
  'kunst' => ['ordner' => 'alpha/kunst', 'adresse' => '/alpha/kunst/'],
];
const TYPEN = ['html' => 'text/html; charset=utf-8', 'js' => 'text/javascript; charset=utf-8', 'mjs' => 'text/javascript; charset=utf-8', 'css' => 'text/css; charset=utf-8',
  'json' => 'application/json; charset=utf-8', 'png' => 'image/png', 'jpg' => 'image/jpeg', 'webp' => 'image/webp', 'svg' => 'image/svg+xml', 'woff2' => 'font/woff2'];

header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
$bereich = BEREICHE[(string)($_GET['bereich'] ?? '')] ?? null;
$datei = (string)($_GET['datei'] ?? '');
if ($datei === '') $datei = 'index.html';
$endung = strtolower(pathinfo($datei, PATHINFO_EXTENSION));
$pfad = $bereich ? dirname(__DIR__) . '/' . $bereich['ordner'] . '/' . $datei : '';
if (!$bereich || !preg_match('/^[a-z0-9][a-z0-9._-]*$/', $datei) || !isset(TYPEN[$endung]) || !is_file($pfad)) { http_response_code(404); header('Content-Type: text/plain; charset=utf-8'); echo "Nicht gefunden\n"; exit; }

if (!privat_angemeldet()) {
  header('Cache-Control: no-store');
  if ($endung === 'html') { header('Location: /privat/?weiter=' . rawurlencode($bereich['adresse'] . ($datei === 'index.html' ? '' : $datei)), true, 302); exit; }
  http_response_code(401); header('Content-Type: text/plain; charset=utf-8'); echo "Bitte anmelden\n"; exit;
}
header('Cache-Control: private, max-age=600');   // wie die übrige Website zehn Minuten (Versionsmarken ?v=), aber nur im eigenen Browser
header('Content-Type: ' . TYPEN[$endung]);
header('Content-Length: ' . filesize($pfad));
readfile($pfad);
