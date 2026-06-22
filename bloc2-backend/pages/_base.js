// _base.js - le squelette HTML commun + helper d'echappement

export function esc(v) {
    return String(v ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export function gabarit(titre, contenu) {
    return `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Wakdo zinc - ${esc(titre)}</title>
    <link rel="stylesheet" href="/zinc/asset/style-zinc.css">
</head>
<body>
${contenu}
</body>
</html>`;
}
