<?php
// Privater Bereich: Suche in Christians Texten – die erste Stufe der eigenen KI (ornament-studio, llm/). Dasselbe Verfahren wie
// llm/suche.py (BM25 über grob gekappte deutsche Wortstämme, Titel zählt doppelt), nur angemeldet.
// Die Texte stehen nie im öffentlichen Repository und nie in der Website: Im privaten Repository legt der Workflow «Korpus»
// (korpus.yml) llm/daten/korpus.jsonl als Artefakt ab; diese Datei holt es mit dem Schlüssel der Stimme (Actions: lesen reicht)
// höchstens einmal am Tag nach ~/ornament-geheim/privat/, ausserhalb der Website.
//   GET suche.php?q=Frage[&art=eigen][&n=8]  → { treffer: [{ titel, abschnitt, art, datei, adresse, text, wert }], stand }
//   GET suche.php?lies=ID                    → { eintrag: { … ganzer Text … } }
declare(strict_types=1);
require __DIR__ . '/_zugang.php';

const KORPUS_NEU = 86400;
const ARTEN = ['eigen', 'eigen-gemischt', 'arbeitsdokument', 'gespraech', 'wiki'];
const STOPP = ['der','die','das','den','dem','des','ein','eine','einer','eines','einem','einen','und','oder','aber','als','auch','auf','aus','bei','bis','durch','für','im','in','ist','sind','war','mit','nach','nicht','noch','nur','ob','sich','sie','er','es','wir','ihr','man','so','über','um','von','vor','was','wer','wie','wird','werden','zu','zum','zur','dass','kann','the','of','and','to','a','is'];

privat_kopf();
$z = privat_zugang();
if (!$z) privat_antwort(503, ['fehler' => 'Kein Zugang hinterlegt']);
if (!privat_angemeldet($z)) privat_antwort(401, ['fehler' => 'Bitte anmelden']);
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') privat_antwort(405, ['fehler' => 'Nur GET']);

function woerter(string $text): array {
  preg_match_all('/[a-zäöüàéèç0-9]+/u', mb_strtolower($text), $m);
  $aus = [];
  $stopp = array_flip(STOPP);
  foreach ($m[0] as $w) {
    if (isset($stopp[$w]) || mb_strlen($w) < 2) continue;
    $w = str_replace(['ä', 'ö', 'ü'], ['a', 'o', 'u'], $w);
    foreach (['ungen', 'ung', 'en', 'er', 'es', 'em', 'e'] as $e) {
      if (mb_strlen($w) > mb_strlen($e) + 3 && str_ends_with($w, $e)) { $w = mb_substr($w, 0, -mb_strlen($e)); break; }
    }
    $aus[] = $w;
  }
  return $aus;
}

function github_holen(array $z, string $pfad, ?string $datei = null): array {
  $api = (privat_test() && getenv('ORNAMENT_GITHUB_API')) ? (string)getenv('ORNAMENT_GITHUB_API') : 'https://api.github.com';
  $ch = curl_init($api . '/repos/' . $z['repo'] . $pfad);
  curl_setopt_array($ch, [CURLOPT_HTTPHEADER => ['Accept: application/vnd.github+json', 'Authorization: Bearer ' . $z['github_token'], 'X-GitHub-Api-Version: 2022-11-28', 'User-Agent: ornament-cloud-privat'],
    CURLOPT_TIMEOUT => 60, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3]);   // die Weiterleitung zum Artefakt bekommt den Schlüssel nicht mit
  if ($datei !== null) { $fh = fopen($datei, 'wb'); curl_setopt($ch, CURLOPT_FILE, $fh); } else curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
  $roh = curl_exec($ch);
  $status = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  curl_close($ch);
  if (isset($fh)) fclose($fh);
  return [$status, $datei === null && is_string($roh) ? (json_decode($roh, true) ?? []) : []];
}

/** holt das jüngste Artefakt «korpus» und baut den Suchindex; false, wenn es nicht ging (dann bleibt der alte Stand) */
function auffrischen(array $z, string $ordner): bool {
  if (empty($z['github_token']) || empty($z['repo']) || !preg_match('~^[\w.-]+/[\w.-]+$~', (string)$z['repo'])) return false;
  [$s, $laeufe] = github_holen($z, '/actions/workflows/korpus.yml/runs?status=success&per_page=1');
  $lauf = $laeufe['workflow_runs'][0] ?? null;
  if ($s !== 200 || !$lauf) return false;
  [$s, $arts] = github_holen($z, '/actions/runs/' . (int)$lauf['id'] . '/artifacts');
  $art = null;
  foreach ($arts['artifacts'] ?? [] as $x) if (($x['name'] ?? '') === 'korpus' && empty($x['expired'])) $art = $x;
  if ($s !== 200 || !$art) return false;
  $zip = "$ordner/korpus.zip";
  [$s] = github_holen($z, '/actions/artifacts/' . (int)$art['id'] . '/zip', $zip);
  $za = new ZipArchive();
  if ($s !== 200 || $za->open($zip) !== true) { @unlink($zip); return false; }
  $roh = $za->getFromName('korpus.jsonl');
  $za->close(); @unlink($zip);
  if (!is_string($roh) || $roh === '') return false;
  $eintraege = [];
  foreach (explode("\n", $roh) as $zeile) {
    $e = json_decode($zeile, true);
    if (is_array($e) && isset($e['id'], $e['text'])) $eintraege[] = array_intersect_key($e, array_flip(['id', 'datei', 'titel', 'abschnitt', 'art', 'adresse', 'text']));
  }
  if (!$eintraege) return false;
  $tf = []; $df = []; $laenge = [];
  foreach ($eintraege as $e) {
    $w = array_merge(woerter((string)$e['text']), woerter(($e['titel'] ?? '') . ' ' . ($e['abschnitt'] ?? '')), woerter(($e['titel'] ?? '') . ' ' . ($e['abschnitt'] ?? '')));
    $zaehl = array_count_values($w);
    $tf[] = $zaehl; $laenge[] = count($w);
    foreach ($zaehl as $x => $_) $df[$x] = ($df[$x] ?? 0) + 1;
  }
  $index = ['eintraege' => $eintraege, 'tf' => $tf, 'df' => $df, 'laenge' => $laenge, 'stand' => $lauf['created_at'] ?? gmdate('c')];
  file_put_contents("$ordner/korpus.index.neu", serialize($index));
  rename("$ordner/korpus.index.neu", "$ordner/korpus.index");
  return true;
}

$ordner = privat_geheim() . '/privat';
@mkdir($ordner, 0700, true);
$indexDatei = "$ordner/korpus.index";
$alt = is_file($indexDatei) ? time() - filemtime($indexDatei) : PHP_INT_MAX;
if ($alt > KORPUS_NEU) {
  if (!auffrischen($z, $ordner) && is_file($indexDatei)) touch($indexDatei);   // nicht bei jeder Frage neu versuchen
}
if (!is_file($indexDatei)) privat_antwort(503, ['fehler' => 'Die Texte sind noch nicht da. Im privaten Repository muss der Workflow «Korpus» einmal gelaufen sein.']);
$I = unserialize((string)file_get_contents($indexDatei), ['allowed_classes' => false]);
if (!is_array($I)) privat_antwort(500, ['fehler' => 'Suchindex unlesbar']);

if (isset($_GET['lies'])) {
  foreach ($I['eintraege'] as $e) if ($e['id'] === (string)$_GET['lies']) privat_antwort(200, ['eintrag' => $e]);
  privat_antwort(404, ['fehler' => 'Nicht gefunden']);
}

$frage = trim((string)($_GET['q'] ?? ''));
if ($frage === '' || mb_strlen($frage) > 500) privat_antwort(400, ['fehler' => 'Bitte eine Frage oder ein paar Wörter eingeben']);
$art = in_array($_GET['art'] ?? '', ARTEN, true) ? (string)$_GET['art'] : null;
$n = max(1, min(20, (int)($_GET['n'] ?? 8)));
$q = woerter($frage);
$N = count($I['eintraege']);
$mittel = array_sum($I['laenge']) / max(1, $N);
[$k1, $b] = [1.5, 0.75];
$treffer = [];
foreach ($I['eintraege'] as $i => $e) {
  if ($art && ($e['art'] ?? '') !== $art) continue;
  $s = 0.0;
  foreach ($q as $x) {
    $f = $I['tf'][$i][$x] ?? 0;
    if (!$f) continue;
    $d = $I['df'][$x];
    $s += log(1 + ($N - $d + 0.5) / ($d + 0.5)) * $f * ($k1 + 1) / ($f + $k1 * (1 - $b + $b * $I['laenge'][$i] / $mittel));
  }
  if ($s > 0) $treffer[] = [$s, $i];
}
usort($treffer, fn($x, $y) => $y[0] <=> $x[0]);
$aus = [];
foreach (array_slice($treffer, 0, $n) as [$s, $i]) {
  $e = $I['eintraege'][$i];
  $text = (string)$e['text'];
  $aus[] = ['id' => $e['id'], 'titel' => $e['titel'] ?? '', 'abschnitt' => $e['abschnitt'] ?? '', 'art' => $e['art'] ?? '', 'datei' => $e['datei'] ?? '', 'adresse' => $e['adresse'] ?? '',
    'text' => mb_strlen($text) > 700 ? mb_substr($text, 0, 700) . ' …' : $text, 'ganz' => mb_strlen($text) <= 700, 'wert' => round($s, 2)];
}
privat_antwort(200, ['treffer' => $aus, 'stand' => $I['stand'] ?? null, 'abschnitte' => $N]);
