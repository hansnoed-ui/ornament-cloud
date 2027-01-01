<?php
// LAB Studio. Eine Datei pro Karte. Anhänge liegen ausserhalb des Webroots, nie im Git- oder rsync-Verzeichnis.
declare(strict_types=1);
require __DIR__ . '/_zugang.php';
privat_kopf();
ini_set('display_errors', '0');
umask(0077);
const TEIL = 1048576;
const MAX_DATEI = 536870912;
const MAX_KARTE = 2097152;
const TYPEN_STUDIO = [
    'image' => ['image/png','image/jpeg','image/webp','image/gif','image/avif'],
    'video' => ['video/mp4','video/webm','video/quicktime','video/ogg','video/x-m4v'],
    'audio' => ['audio/wav','audio/x-wav','audio/mpeg','audio/mp4','audio/x-m4a','audio/ogg','audio/webm','audio/flac','audio/x-flac','audio/aac','audio/opus','audio/mp3'],
    'application' => ['application/pdf'], 'archive' => ['application/zip'],
];

function fehler(int $status = 400, string $text = 'Ungültige Kartendaten'): void {
    privat_antwort($status, ['fehler' => $text]);
}
function muss(bool $ok): void { if (!$ok) fehler(); }
function kennung($s): string {
    muss(is_string($s) && preg_match('/^[a-z0-9][a-z0-9-]{0,79}$/D', $s) === 1);
    return $s;
}
function token_datei($s): string {
    muss(is_string($s) && preg_match('/^[a-f0-9]{32}$/D', $s) === 1);
    return $s;
}
function karte_lesen(string $pfad): ?array {
    if (!is_file($pfad)) return null;
    $k = json_decode((string)file_get_contents($pfad), true);
    if (!is_array($k) || !isset($k['id'], $k['rev'])) fehler(500, 'Karte konnte nicht gelesen werden.');
    return $k;
}
function anhaenge(?array $k): array {
    $liste = [];
    foreach (($k['variants'] ?? []) as $v) foreach ($v['assets'] as $a) {
        if (isset($a['blob'])) $liste[$a['blob']] = $a;
    }
    return $liste;
}
function texte(array $obj, array $felder): void {
    foreach ($felder as $f) muss(is_string($obj[$f] ?? null));
}
function pruefen(array $k): void {
    texte($k, ['title','description','project','status','type']);
    muss(trim($k['title']) !== '' && trim($k['project']) !== '' && is_bool($k['fav'] ?? null));
    foreach (['tools','decisions','variants'] as $name) muss(is_array($k[$name] ?? null) && array_is_list($k[$name]));
    foreach ($k['tools'] as $t) muss(is_string($t));
    foreach ($k['decisions'] as $d) {
        muss(is_array($d) && is_int($d['date'] ?? null));
        texte($d, ['context','choice','reason']);
    }
    muss(count($k['variants']) > 0 && !isset($k['deleted']));
    $ids = [];
    $medien = [];
    foreach ($k['variants'] as $v) {
        muss(is_array($v));
        $id = kennung($v['id'] ?? null);
        muss(!isset($ids[$id]));
        $ids[$id] = true;
        texte($v, ['name','notes','steps','questions','links']);
        muss(trim($v['name']) !== '' && is_array($v['assets'] ?? null) && array_is_list($v['assets']));
        foreach ($v['assets'] as $a) {
            muss(is_array($a) && !isset($a['file']));
            texte($a, ['name','kind']);
            if (isset($a['url'])) {
                muss(!isset($a['blob']) && $a['kind'] === 'image' && is_string($a['url']) && preg_match('/^s[1-6]-[0-2]\.webp$/D',$a['url']) === 1);
                continue;
            }
            $key = token_datei($a['blob'] ?? null);
            if (isset($medien[$key])) muss($medien[$key] === $a);
            $medien[$key] = $a;
            muss(is_int($a['size'] ?? null) && $a['size'] > 0 && $a['size'] <= MAX_DATEI);
            if (!in_array($a['mime'] ?? '', TYPEN_STUDIO[$a['kind']] ?? [], true)) fehler(415, 'Dieses Medienformat wird nicht unterstützt.');
        }
    }
}

// HTTP-Bereiche für Spulen und Start mitten im Film. Kein Dateiname wird als Pfad verwendet.
function ausliefern(string $ordner, array $karte, string $key): void {
    $a = anhaenge($karte)[$key] ?? null;
    if (!$a || !is_file("$ordner/$key.bin")) fehler(404, 'Datei fehlt.');
    $datei = fopen("$ordner/$key.bin", 'rb');
    if (!$datei) fehler(500, 'Datei konnte nicht geöffnet werden.');
    $n = $a['size'];
    $start = 0;
    $ende = $n - 1;
    header('Accept-Ranges: bytes');
    header('Content-Security-Policy: sandbox; default-src \'none\'');
    header('Cross-Origin-Resource-Policy: same-origin');
    header('Content-Type: ' . $a['mime']);
    $art = in_array($a['kind'], ['image','audio','video'], true) ? 'inline' : 'attachment';
    header("Content-Disposition: $art; filename*=UTF-8''" . rawurlencode($a['name']));
    if (isset($_SERVER['HTTP_RANGE'])) {
        $ok = preg_match('/^bytes=(\d*)-(\d*)$/D', $_SERVER['HTTP_RANGE'], $m);
        if ($ok && $m[1] === '') $start = max(0, $n - (int)$m[2]);
        elseif ($ok) {
            $start = (int)$m[1];
            if ($m[2] !== '') $ende = min($ende, (int)$m[2]);
        }
        if (!$ok || $start > $ende) {
            http_response_code(416);
            header("Content-Range: bytes */$n");
            exit;
        }
        http_response_code(206);
        header("Content-Range: bytes $start-$ende/$n");
    }
    $rest = $ende - $start + 1;
    header("Content-Length: $rest");
    if ($_SERVER['REQUEST_METHOD'] === 'HEAD') exit;
    fseek($datei, $start);
    while ($rest > 0 && !connection_aborted()) {
        $teil = fread($datei, min($rest, 65536));
        if ($teil === false || $teil === '') break;
        echo $teil;
        $rest -= strlen($teil);
    }
    fclose($datei);
    exit;
}

if (!privat_angemeldet()) fehler(401, 'Bitte erneut im privaten Bereich anmelden und danach noch einmal versuchen.');
$methode = $_SERVER['REQUEST_METHOD'];
$schreiben = $methode === 'POST';
if (!$schreiben && !in_array($methode, ['GET','HEAD'], true)) fehler(405, 'Methode nicht erlaubt.');
if ($schreiben && (($_SERVER['HTTP_ORIGIN'] ?? '') !== privat_herkunft() || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site')) fehler(403, 'Fremde Herkunft.');
$basis = privat_geheim() . '/lab-studio';
if (!is_dir($basis) && !@mkdir($basis, 0700, true) && !is_dir($basis)) fehler(503, 'Privater Speicher nicht erreichbar.');
if (!$schreiben && !isset($_GET['karte'])) {
    $liste = glob($basis . '/*.json');
    if ($liste === false) fehler(500, 'Karten konnten nicht gelesen werden.');
    $karten = [];
    foreach ($liste as $f) {
        $k = karte_lesen($f);
        if ($k) $karten[] = $k;
    }
    privat_antwort(200, ['karten' => $karten]);
}
$karte = kennung($_GET['karte'] ?? null);
$pfad = "$basis/$karte.json";
$ordner = "$basis/$karte";
if (!$schreiben) ausliefern($ordner, karte_lesen($pfad) ?? [], token_datei($_GET['datei'] ?? null));

// Den Body vor der Sperre lesen, damit ein langsamer Upload andere Geräte nicht blockiert.
$upload = isset($_GET['teil']);
if ($upload) {
    if (($_SERVER['CONTENT_TYPE'] ?? '') !== 'application/octet-stream') fehler(415, 'Binärdaten erwartet.');
    $daten = file_get_contents('php://input', false, null, 0, TEIL + 1);
    muss(is_string($daten) && strlen($daten) > 0 && strlen($daten) <= TEIL);
} else {
    $daten = privat_post_json(MAX_KARTE);
}
$sperre = fopen("$basis/.schreiben", 'c');
if (!$sperre || !flock($sperre, LOCK_EX)) fehler(503, 'Speicher belegt. Bitte erneut versuchen.');
$alt = karte_lesen($pfad);
$rev = $alt['rev'] ?? 0;
if ($upload) {
    $von = filter_var($_GET['teil'], FILTER_VALIDATE_INT);
    muss(is_int($von) && $von >= 0 && $von <= MAX_DATEI - strlen($daten));
    $key = $von === 0 ? bin2hex(random_bytes(16)) : token_datei($_GET['datei'] ?? null);
    if (!is_dir($ordner) && !mkdir($ordner,0700)) fehler(503,'Dateiablage fehlt.');
    $ziel = "$ordner/$key.teil";
    if (($von === 0 && file_exists($ziel)) || ($von > 0 && (!is_file($ziel) || filesize($ziel) !== $von))) fehler(409,'Upload unterbrochen. Bitte nochmals speichern.');
    if (file_put_contents($ziel,$daten,FILE_APPEND) !== strlen($daten)) fehler(507,'Speicherplatz reicht nicht.');
    privat_antwort(200, ['datei'=>$key]);
}
if (($daten['rev'] ?? null) !== $rev || !empty($alt['deleted'])) fehler(409, 'Eine neuere Fassung liegt auf Hostpoint. Sichere deine Notizen und lade das Studio neu.');
if (($daten['loeschen'] ?? false) === true) {
    $neu = ['id'=>$karte, 'deleted'=>true];
} else {
    $neu = $daten['eintrag'] ?? null;
    muss(is_array($neu) && ($neu['id'] ?? null) === $karte);
    pruefen($neu);
}
$neu['rev'] = $rev + 1;
$neu['updated'] = (int)floor(microtime(true)*1000);
$vorher = anhaenge($alt);
$jetzt = anhaenge($neu);
// Erst alle Medien und den Platz für die Metadaten prüfen. Bis zum letzten
// rename bleibt die vorherige Revision mitsamt ihren Anhängen lesbar.
$neuDateien = [];
foreach ($jetzt as $key => $a) {
    if (isset($vorher[$key])) {
        muss($vorher[$key]['mime'] === $a['mime'] && $vorher[$key]['size'] === $a['size']);
        $quelle = "$ordner/$key.bin";
    } else {
        $quelle = "$ordner/$key.teil";
        $neuDateien[$quelle] = "$ordner/$key.bin";
    }
    if (!is_file($quelle) || filesize($quelle) !== $a['size']) fehler(409, 'Medium fehlt oder ist unvollständig. Bitte nochmals speichern.');
}
$json = json_encode($neu, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
$ok = file_put_contents("$pfad.neu", $json) === strlen($json);
$verschoben = [];
foreach ($neuDateien as $quelle => $ziel) {
    if (!$ok || !rename($quelle, $ziel)) { $ok = false; break; }
    $verschoben[$ziel] = $quelle;
}
if (!$ok || !rename("$pfad.neu", $pfad)) {
    foreach ($verschoben as $ziel => $quelle) @rename($ziel, $quelle);
    @unlink("$pfad.neu");
    fehler(507, 'Karte konnte nicht gespeichert werden.');
}
foreach (array_diff_key($vorher,$jetzt) as $key=>$_) @unlink("$ordner/$key.bin");
// Jede erfolgreiche Änderung räumt auch abgebrochene Übertragungen auf.
foreach (glob("$basis/*/*.teil") ?: [] as $teil) if (filemtime($teil) < time() - 86400) @unlink($teil);
privat_antwort(200, $neu);
