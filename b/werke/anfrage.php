<?php
// Werke: Anfrage und Reservation (2. Dezember 2026, Entscheid von Christian: zuerst Anfrage mit Reservation, Bezahlen mit Stripe später).
// Die Werkseiten (tools/b-werke.mjs, src/b/werk.js) schicken die Anfrage hierher; die Adresse ist /werke/anfrage.php (.htaccess, Neubau an der Wurzel).
//
//   GET  anfrage.php?status=SLUG   → { reserviert: false } oder { reserviert: true, bis: ISO }
//   POST anfrage.php  { werk, name, mail, land, nachricht, reservieren, sprache, website (Falle, leer) }
//                                  → { ok: true, reserviertBis?: ISO }   oder Fehler { ok: false, fehler }
//
// Was es tut: eine Mail an Christian (Antwort-an = Absender), auf Wunsch eine Reservation für 48 Stunden. Die Reservationen und eine
// schlichte Sperre gegen Massenanfragen liegen in b/werke/anfragen/ neben dieser Datei; der Ordner ist vom Deploy ausgenommen
// (tools/hostpoint/ausschluss.txt), damit rsync --delete ihn nicht leert, und für Besucher gesperrt (.htaccess im Ordner).
// An den Absender geht keine Mail: so kann niemand über dieses Formular Mails an fremde Adressen auslösen.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const EMPFAENGER = 'info@ornament.cloud';
const ABSENDER = 'werke@ornament.cloud';
const STUNDEN = 48;

$ordner = __DIR__ . '/anfragen';
if (!is_dir($ordner)) { @mkdir($ordner, 0750, true); }
if (!file_exists("$ordner/.htaccess")) { @file_put_contents("$ordner/.htaccess", "Require all denied\n"); }

// Die Werke, die eine Werkseite haben: der Ordner b/werke/<slug>/ mit index.html
function werkGueltig($slug) {
  return is_string($slug) && preg_match('/^[a-z0-9][a-z0-9-]{0,80}$/', $slug) && $slug !== 'echtheit' && $slug !== 'erfassen' && is_file(__DIR__ . "/$slug/index.html");
}
function titelVon($slug) {
  $html = @file_get_contents(__DIR__ . "/$slug/index.html");
  if ($html && preg_match('/<h1 class="werk-titel">([^<]*)</', $html, $m)) return html_entity_decode($m[1], ENT_QUOTES, 'UTF-8');
  return $slug;
}
function nummerVon($slug) {
  $html = @file_get_contents(__DIR__ . "/$slug/index.html");
  if ($html && preg_match('/data-nummer="([^"]*)"/', $html, $m)) return html_entity_decode($m[1], ENT_QUOTES, 'UTF-8');
  return '';
}
function reservation($ordner, $slug) {
  $f = "$ordner/reservation-$slug.json";
  if (!is_file($f)) return null;
  $r = json_decode(@file_get_contents($f), true);
  if (!$r || !isset($r['bis']) || strtotime($r['bis']) < time()) return null;
  return $r;
}
function antworte($code, $daten) { http_response_code($code); echo json_encode($daten, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $slug = $_GET['status'] ?? '';
  if (!werkGueltig($slug)) antworte(404, ['ok' => false, 'fehler' => 'unbekanntes Werk']);
  $r = reservation($ordner, $slug);
  antworte(200, $r ? ['reserviert' => true, 'bis' => $r['bis']] : ['reserviert' => false]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') antworte(405, ['ok' => false, 'fehler' => 'nur GET und POST']);

$roh = file_get_contents('php://input', false, null, 0, 20000);
$d = json_decode($roh, true);
if (!is_array($d)) antworte(400, ['ok' => false, 'fehler' => 'ungültige Anfrage']);
if (!empty($d['website'])) antworte(200, ['ok' => true]);   // Falle für Roboter: so tun, als sei alles gut

$slug = $d['werk'] ?? '';
$name = trim(mb_substr((string)($d['name'] ?? ''), 0, 120));
$mail = trim(mb_substr((string)($d['mail'] ?? ''), 0, 200));
$land = trim(mb_substr((string)($d['land'] ?? ''), 0, 80));
$text = trim(mb_substr((string)($d['nachricht'] ?? ''), 0, 3000));
$reservieren = !empty($d['reservieren']);
$sprache = ($d['sprache'] ?? 'de') === 'en' ? 'en' : 'de';

if (!werkGueltig($slug)) antworte(400, ['ok' => false, 'fehler' => 'unbekanntes Werk']);
if ($name === '' || $land === '' || !filter_var($mail, FILTER_VALIDATE_EMAIL)) antworte(400, ['ok' => false, 'fehler' => 'Name, E-Mail und Land fehlen']);
foreach ([$name, $mail, $land] as $feld) if (preg_match('/[\r\n]/', $feld)) antworte(400, ['ok' => false, 'fehler' => 'ungültige Angaben']);

// Sperre: höchstens 5 Anfragen je Stunde und Adresse (IP als Prüfsumme, nicht im Klartext)
$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'werke');
$sperre = "$ordner/sperre.json";
$liste = is_file($sperre) ? (json_decode(@file_get_contents($sperre), true) ?: []) : [];
$jetzt = time();
$liste = array_filter($liste, fn($e) => $e['t'] > $jetzt - 3600);
if (count(array_filter($liste, fn($e) => $e['ip'] === $ip)) >= 5) antworte(429, ['ok' => false, 'fehler' => 'zu viele Anfragen, bitte später']);
$liste[] = ['ip' => $ip, 't' => $jetzt];
@file_put_contents($sperre, json_encode(array_values($liste)), LOCK_EX);

$titel = titelVon($slug);
$nummer = nummerVon($slug);
$bis = null;
if ($reservieren) {
  $bestehend = reservation($ordner, $slug);
  if (!$bestehend) {
    $bis = gmdate('c', $jetzt + STUNDEN * 3600);
    @file_put_contents("$ordner/reservation-$slug.json", json_encode(['bis' => $bis, 'name' => $name, 'mail' => $mail, 'land' => $land, 'seit' => gmdate('c', $jetzt)], JSON_UNESCAPED_UNICODE), LOCK_EX);
  }
}

$betreff = "Anfrage: $titel" . ($nummer ? " ($nummer)" : '') . ($bis ? ' – reserviert' : '');
$zeilen = [
  "Anfrage zum Werk «$titel»" . ($nummer ? ", $nummer" : ''),
  "https://ornament.cloud/" . ($sprache === 'en' ? 'en/' : '') . "werke/$slug/",
  '',
  "Name: $name",
  "E-Mail: $mail",
  "Land: $land",
  "Sprache: " . ($sprache === 'en' ? 'Englisch' : 'Deutsch'),
  $reservieren ? ($bis ? 'Reserviert bis: ' . (new DateTime($bis))->setTimezone(new DateTimeZone('Europe/Zurich'))->format('d.m.Y H:i') : 'Reservation gewünscht, aber das Werk war schon reserviert.') : 'Keine Reservation.',
  '',
  $text,
  '',
  '– Gesendet über das Formular auf ornament.cloud. «Antworten» geht direkt an den Absender.',
];
$kopf = [
  'From: ornament.cloud <' . ABSENDER . '>',
  'Reply-To: ' . (preg_replace('/[^\p{L}\p{N} .\'-]/u', '', $name)) . " <$mail>",
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
];
$ok = @mail(EMPFAENGER, '=?UTF-8?B?' . base64_encode($betreff) . '?=', implode("\n", $zeilen), implode("\r\n", $kopf), '-f' . ABSENDER);

// Jede Anfrage auch als Datei, falls eine Mail verloren geht
@file_put_contents("$ordner/anfragen.jsonl", json_encode(['zeit' => gmdate('c', $jetzt), 'werk' => $slug, 'name' => $name, 'mail' => $mail, 'land' => $land, 'text' => $text, 'reserviertBis' => $bis, 'mail_ok' => $ok], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);

if (!$ok) {   // ohne Mail weiss Christian nichts davon: die Reservation zurücknehmen, die Seite bietet die Mail an
  if ($bis) @unlink("$ordner/reservation-$slug.json");
  antworte(502, ['ok' => false, 'fehler' => 'Mail nicht gesendet']);
}
antworte(200, $bis ? ['ok' => true, 'reserviertBis' => $bis] : ['ok' => true]);
