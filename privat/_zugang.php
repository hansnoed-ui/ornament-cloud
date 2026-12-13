<?php
// Privater Bereich (privat/, 8. Dezember 2026): gemeinsame Anmeldung für alles hinter dem Passwort – die Übersicht /privat/,
// der Hypertext (alpha/kunst/, über tor.php), die Suche in Christians Texten (suche.php) und die Stimme (alpha/voice/stimme.php).
// Das Passwort ist dasselbe wie bei der Stimme (Christian, 8. Dezember 2026: «ja»): sein Hash liegt AUSSERHALB der Website in
// ~/ornament-geheim/stimme.json (GitHub-Secret STIMME_PASSWORT, tools/hostpoint/stimme-zugang.sh). Fehlt die Datei, ist alles zu.
//
// Angemeldet heisst: ein Cookie «ornament_privat» mit Ablaufzeit und Unterschrift (HMAC, Schlüssel aus dem Passwort-Hash). Kein
// Sitzungsspeicher auf dem Server, der nach einer halben Stunde aufräumt; neues Passwort → alle Cookies ungültig. 30 Tage gültig,
// nur über HTTPS, für Skripte unsichtbar (HttpOnly). Nach 5 Fehlversuchen je Viertelstunde und Adresse ist das Anmelden gesperrt.
// Diese Datei wird nur eingebunden; direkt aufgerufen antwortet sie 404.
declare(strict_types=1);

if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) { http_response_code(404); exit; }

const PRIVAT_COOKIE = 'ornament_privat';
const PRIVAT_DAUER = 30 * 86400;
const PRIVAT_FEHLVERSUCHE = 5;
const PRIVAT_SPERRE = 900;

function privat_test(): bool { return PHP_SAPI === 'cli-server'; }   // die Umgebungsvariablen gelten nur für die Tests (php -S), nie auf dem Webspace

/** der Ordner ausserhalb der Website (Heimatordner des Webhostings) */
function privat_geheim(): string {
  if (privat_test() && getenv('ORNAMENT_GEHEIM')) return (string)getenv('ORNAMENT_GEHEIM');
  $g = dirname(__DIR__, 3) . '/ornament-geheim';   // …/www/ornament.cloud/privat → drei Ebenen höher
  if (!is_dir($g) && getenv('HOME')) $g = getenv('HOME') . '/ornament-geheim';
  return $g;
}

function privat_herkunft(): string { return (privat_test() && getenv('ORNAMENT_HERKUNFT')) ? (string)getenv('ORNAMENT_HERKUNFT') : 'https://ornament.cloud'; }

/** der Zugang der Stimme: Passwort-Hash, GitHub-Schlüssel (nur Actions) und das private Repository; null, wenn er fehlt */
function privat_zugang(): ?array {
  $roh = @file_get_contents(privat_geheim() . '/stimme.json');
  $z = $roh === false ? null : json_decode($roh, true);
  if (!is_array($z) || empty($z['passwort_hash']) || !is_string($z['passwort_hash'])) return null;
  return $z;
}

function privat_unterschrift(array $z, int $ablauf): string {
  return hash_hmac('sha256', 'privat|' . $ablauf, hash_hmac('sha256', 'ornament-privat', $z['passwort_hash']));
}

function privat_angemeldet(?array $z = null): bool {
  $z = $z ?? privat_zugang();
  $c = (string)($_COOKIE[PRIVAT_COOKIE] ?? '');
  if (!$z || !preg_match('/^(\d{10})\.([a-f0-9]{64})$/', $c, $m)) return false;
  return (int)$m[1] > time() && hash_equals(privat_unterschrift($z, (int)$m[1]), $m[2]);
}

function privat_cookie(string $wert, int $ablauf): void {
  setcookie(PRIVAT_COOKIE, $wert, ['expires' => $ablauf, 'path' => '/', 'secure' => strncmp(privat_herkunft(), 'https://', 8) === 0, 'httponly' => true, 'samesite' => 'Lax']);
}

function privat_lesen(string $f): array { $r = @file_get_contents($f); $d = $r === false ? null : json_decode($r, true); return is_array($d) ? $d : []; }
function privat_schreiben(string $f, array $d): void { file_put_contents($f . '.neu', json_encode($d, JSON_UNESCAPED_UNICODE)); rename($f . '.neu', $f); }

/** prüft das Passwort; true bei Erfolg (Cookie gesetzt), sonst 'falsch' oder 'gesperrt' */
function privat_anmelden(array $z, $passwort) {
  $ordner = privat_geheim() . '/privat';
  @mkdir($ordner, 0700, true);
  $sperre = "$ordner/sperre.json";
  $s = privat_lesen($sperre);
  $ich = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . gmdate('Y-m-d'));
  $versuche = array_values(array_filter($s[$ich] ?? [], fn($t) => $t > time() - PRIVAT_SPERRE));
  if (count($versuche) >= PRIVAT_FEHLVERSUCHE) return 'gesperrt';
  if (!is_string($passwort) || $passwort === '' || !password_verify($passwort, $z['passwort_hash'])) {
    $versuche[] = time();
    $s = array_filter($s, fn($v) => is_array($v) && max($v ?: [0]) > time() - PRIVAT_SPERRE);
    $s[$ich] = $versuche;
    privat_schreiben($sperre, $s);
    return 'falsch';
  }
  $ablauf = time() + PRIVAT_DAUER;
  privat_cookie($ablauf . '.' . privat_unterschrift($z, $ablauf), $ablauf);
  return true;
}

function privat_abmelden(): void { privat_cookie('', time() - 3600); }

function privat_kopf(): void {
  header('Cache-Control: no-store');
  header('Expires: Thu, 01 Jan 1970 00:00:00 GMT');   // sonst setzt mod_expires (.htaccess) zehn Minuten Zwischenspeicher
  header('X-Content-Type-Options: nosniff');
  header('X-Robots-Tag: noindex, nofollow');
}

function privat_antwort(int $status, array $daten): void {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($daten, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

/** POST nur von ornament.cloud selbst und nur als JSON */
function privat_post_json(int $max = 20000): array {
  if (($_SERVER['HTTP_ORIGIN'] ?? '') !== privat_herkunft() || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') === 'cross-site') privat_antwort(403, ['fehler' => 'Fremde Herkunft']);
  if (strncmp(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json', 16) !== 0) privat_antwort(415, ['fehler' => 'Nur JSON']);
  $roh = file_get_contents('php://input', false, null, 0, $max + 1);
  if (strlen((string)$roh) > $max) privat_antwort(413, ['fehler' => 'Zu gross']);
  $b = json_decode((string)$roh, true);
  if (!is_array($b)) privat_antwort(400, ['fehler' => 'Kein gültiges JSON']);
  return $b;
}
