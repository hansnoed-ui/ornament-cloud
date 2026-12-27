<?php
// Privater Bereich: Filme der Reel-Seite hochladen (27. Dezember 2026; Christian wählte «Hochladen im privaten Bereich»). Nur angemeldet.
//   GET  film.php                                → { filme: [{ id, bytes, zeit }] }
//   GET  film.php?id=z01a&gesamt=…&marke=…       → { da }   wie viele Bytes dieses Uploads schon hier sind (Fortsetzen nach einem Netzabbruch)
//   POST film.php?id=z01a&gesamt=…&marke=…&ab=…  → { da, fertig }   ein Stück (application/octet-stream), genau ab der Stelle «da»; sonst 409 mit { da }
// Der Film kommt in Stücken, weil PHP grosse Anfragen ablehnt (post_max_size). Er wächst ausserhalb der Website in ~/ornament-geheim/filme/ und
// kommt erst vollständig nach b/reels/filme/<id>.mp4. Der Ordner ist nicht in Git und von rsync --delete ausgenommen (tools/hostpoint/ausschluss.txt).
declare(strict_types=1);
require __DIR__ . '/_zugang.php';

const FILM_MAX = 80 * 1024 * 1024;
const FILM_STUECK = 2 * 1024 * 1024;

privat_kopf();
if (!privat_angemeldet()) privat_antwort(401, ['fehler' => 'Bitte anmelden']);
$ziel = (privat_test() && getenv('ORNAMENT_FILME')) ? (string)getenv('ORNAMENT_FILME') : dirname(__DIR__) . '/b/reels/filme';
$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($methode !== 'GET' && $methode !== 'POST') privat_antwort(405, ['fehler' => 'Nur GET und POST']);

if ($methode === 'GET' && !isset($_GET['id'])) {
  $filme = [];
  foreach (glob($ziel . '/z[0-9][0-9][abc].mp4') ?: [] as $f) $filme[] = ['id' => basename($f, '.mp4'), 'bytes' => filesize($f), 'zeit' => gmdate('c', (int)filemtime($f))];
  privat_antwort(200, ['filme' => $filme]);
}

$text = fn(string $k): string => is_string($_GET[$k] ?? null) ? $_GET[$k] : '';
$id = $text('id'); $marke = $text('marke'); $gesamt = $text('gesamt');
if (!preg_match('/^z(0[1-9]|[1-4]\d)[abc]$/D', $id) || !preg_match('/^[a-f0-9]{16}$/D', $marke) || !preg_match('/^[1-9]\d{0,9}$/D', $gesamt)) privat_antwort(400, ['fehler' => 'Angaben fehlen']);
$gesamt = (int)$gesamt;
if ($gesamt > FILM_MAX) privat_antwort(413, ['fehler' => 'Der Film ist grösser als 80 MB']);

$ordner = privat_geheim() . '/filme';
if (!is_dir($ordner) && !@mkdir($ordner, 0700, true) && !is_dir($ordner)) privat_antwort(500, ['fehler' => 'Der Ordner für den Upload liess sich nicht anlegen']);
$teil = "$ordner/$id-$marke-$gesamt.teil";
if ($methode === 'GET') privat_antwort(200, ['da' => is_file($teil) ? filesize($teil) : 0]);

if (($_SERVER['HTTP_ORIGIN'] ?? '') !== privat_herkunft() || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') === 'cross-site') privat_antwort(403, ['fehler' => 'Fremde Herkunft']);
if (strtolower($_SERVER['CONTENT_TYPE'] ?? '') !== 'application/octet-stream') privat_antwort(415, ['fehler' => 'Nur Filmdaten']);
$stueck = (string)file_get_contents('php://input', false, null, 0, FILM_STUECK + 1);
if ($stueck === '' || strlen($stueck) > FILM_STUECK) privat_antwort(413, ['fehler' => 'Stück leer oder zu gross']);

foreach (glob("$ordner/*.teil") ?: [] as $f) if ($f !== $teil && filemtime($f) < time() - 2 * 86400) @unlink($f);   // liegen gebliebene Anfänge
$h = fopen($teil, 'c+b');
if (!$h || !flock($h, LOCK_EX)) privat_antwort(500, ['fehler' => 'Der Film liess sich nicht ablegen']);
$da = (int)fstat($h)['size'];
if ($text('ab') !== (string)$da) privat_antwort(409, ['fehler' => 'Falsche Stelle', 'da' => $da]);
if ($da + strlen($stueck) > $gesamt) privat_antwort(413, ['fehler' => 'Mehr Daten als angekündigt']);
if ($da === 0 && substr($stueck, 4, 4) !== 'ftyp') { fclose($h); @unlink($teil); privat_antwort(415, ['fehler' => 'Das ist kein MP4']); }
fseek($h, $da);
if (fwrite($h, $stueck) !== strlen($stueck) || !fflush($h)) { ftruncate($h, $da); privat_antwort(507, ['fehler' => 'Auf dem Webspace ist kein Platz mehr']); }
$da += strlen($stueck);
if ($da < $gesamt) privat_antwort(200, ['da' => $da, 'fertig' => false]);

if ((!is_dir($ziel) && !@mkdir($ziel, 0755, true) && !is_dir($ziel)) || !@rename($teil, "$ziel/$id.mp4")) { @unlink($teil); privat_antwort(500, ['fehler' => 'Der Film liess sich nicht auf die Website legen']); }
@chmod("$ziel/$id.mp4", 0644);
privat_antwort(200, ['da' => $da, 'fertig' => true]);
