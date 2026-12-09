<?php
declare(strict_types=1);

/**
 * Enregistre les réponses du questionnaire /clap89/ dans un fichier texte.
 *
 * Le fichier n'est JAMAIS écrit sous la racine web : il vit dans un dossier frère
 * de la racine (« donnees-clap89 »), donc impossible à télécharger depuis le site.
 * On le lit par SSH, FTP ou le gestionnaire de fichiers de l'hébergeur.
 */

const MAX_CORPS = 20000;          // octets reçus
const MAX_FICHIER = 2000000;      // le fichier cesse de grossir au-delà
const DELAI_MINI = 5;             // secondes entre deux envois, tous visiteurs confondus

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function repondre(int $code, string $message): never
{
    http_response_code($code);
    echo json_encode(['ok' => $code < 300, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    repondre(405, 'Méthode non autorisée.');
}

// Même origine uniquement (le port éventuel de l'hôte est ignoré).
$origine = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origine !== '') {
    $hote = explode(':', (string) ($_SERVER['HTTP_HOST'] ?? ''))[0];
    if (parse_url($origine, PHP_URL_HOST) !== $hote) {
        repondre(403, 'Origine refusée.');
    }
}

$brut = file_get_contents('php://input', false, null, 0, MAX_CORPS + 1);
if ($brut === false || $brut === '' || strlen($brut) > MAX_CORPS) {
    repondre(413, 'Message vide ou trop long.');
}

$donnees = json_decode($brut, true);
if (!is_array($donnees) || !isset($donnees['texte']) || !is_string($donnees['texte'])) {
    repondre(400, 'Format invalide.');
}
// Champ piège : un robot le remplit, une personne ne le voit pas.
if (($donnees['site'] ?? '') !== '') {
    repondre(200, 'Merci.');
}

// Texte brut : pas de caractères de contrôle, longueur bornée.
$texte = preg_replace('/[^\P{C}\n]/u', '', $donnees['texte']) ?? '';
$texte = trim(mb_substr($texte, 0, 15000));
if ($texte === '') {
    repondre(400, 'Aucune réponse à enregistrer.');
}

$dossier = dirname(rtrim((string) ($_SERVER['DOCUMENT_ROOT'] ?? ''), '/')) . '/donnees-clap89';
if (!is_dir($dossier) && !@mkdir($dossier, 0750, true) && !is_dir($dossier)) {
    error_log('clap89 : dossier ' . $dossier . ' impossible à créer');
    repondre(500, 'Enregistrement impossible pour le moment.');
}
// Défense en profondeur si l'hébergeur place malgré tout ce dossier sous la racine web.
if (!is_file($dossier . '/.htaccess')) {
    @file_put_contents($dossier . '/.htaccess', "Require all denied\nDeny from all\n");
}

$fichier = $dossier . '/retours-clap89.txt';
$verrou = $dossier . '/.dernier-envoi';
if (is_file($verrou) && time() - (int) filemtime($verrou) < DELAI_MINI) {
    repondre(429, 'Trop d\'envois rapprochés, réessaie dans quelques secondes.');
}
if (is_file($fichier) && filesize($fichier) > MAX_FICHIER) {
    repondre(507, 'Stockage plein.');
}

$entete = '=== ' . (new DateTimeImmutable('now', new DateTimeZone('Europe/Paris')))->format('Y-m-d H:i:s') . " ===\n";
if (@file_put_contents($fichier, $entete . $texte . "\n\n", FILE_APPEND | LOCK_EX) === false) {
    error_log('clap89 : écriture impossible dans ' . $fichier);
    repondre(500, 'Enregistrement impossible pour le moment.');
}
@touch($verrou);
@chmod($fichier, 0640);

repondre(200, 'Merci, tes réponses sont enregistrées.');
