<?php
// Privater Bereich: anmelden und abmelden (Regeln in _zugang.php).
//   GET  zugang.php                                   → { bereit, angemeldet }
//   POST zugang.php  { aktion: "anmelden", passwort } → { angemeldet: true }   (401 falsch, 429 gesperrt)
//   POST zugang.php  { aktion: "abmelden" }           → { angemeldet: false }
declare(strict_types=1);
require __DIR__ . '/_zugang.php';

privat_kopf();
$z = privat_zugang();
$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($methode === 'GET') privat_antwort(200, $z ? ['bereit' => true, 'angemeldet' => privat_angemeldet($z)] : ['bereit' => false, 'angemeldet' => false, 'grund' => 'Kein Zugang hinterlegt']);
if ($methode !== 'POST') privat_antwort(405, ['fehler' => 'Nur GET und POST']);
$b = privat_post_json();
switch ($b['aktion'] ?? '') {
  case 'anmelden':
    if (!$z) privat_antwort(503, ['fehler' => 'Kein Zugang hinterlegt']);
    $r = privat_anmelden($z, $b['passwort'] ?? null);
    if ($r === 'gesperrt') privat_antwort(429, ['fehler' => 'Zu viele Versuche, bitte in einer Viertelstunde wieder']);
    if ($r !== true) privat_antwort(401, ['fehler' => 'Passwort stimmt nicht']);
    privat_antwort(200, ['angemeldet' => true]);
  case 'abmelden':
    privat_abmelden();
    privat_antwort(200, ['angemeldet' => false]);
  default:
    privat_antwort(400, ['fehler' => 'Unbekannte Aktion']);
}
