# Lirou – J'apprends à lire 🦊

Application web installable (PWA) ludique pour apprendre à lire aux enfants de **5 à 7 ans** (GS / CP), avec **Lirou le renard**.

👉 **Jouer : https://zinebmeladocap.github.io/lirou/**

- Méthode **syllabique / phonique systématique** recommandée par l'Éducation nationale et le CSEN (Dehaene).
- **112 séances de 10–15 min** (≈ 23 semaines à 5 jours/semaine), répétition espacée des sons.
- Expérience inspirée de Duolingo : parcours, séries 🔥, XP, gemmes, coffres, autocollants, trophées, boutique.
- Voix française du navigateur (synthèse vocale), fonctionne hors-ligne, plusieurs profils enfants, espace parents protégé.
- Données 100 % locales (aucun compte, aucun serveur).

📚 Le plan pédagogique complet est dans [docs/PLAN_APPRENTISSAGE.md](docs/PLAN_APPRENTISSAGE.md).

## Installer sur une tablette / un téléphone

Ouvrir le lien dans Chrome (Android) ou Safari (iPad/iPhone) puis « Ajouter à l'écran d'accueil ».
Pour une bonne voix, vérifier qu'une voix **française** est installée dans les réglages de synthèse vocale de l'appareil.

## Développement

```bash
npm install
npm run dev        # serveur de développement
npx vitest run     # tests
npm run lint       # oxlint
npm run build      # build de production (BASE_PATH=/lirou/ pour GitHub Pages)
```

Structure : `src/data` (sons, mots, phrases, histoires, progression), `src/engine` (générateur d'exercices déchiffrables), `src/store` (profils, récompenses, répétition espacée), `src/exercises` et `src/screens` (interface).

Le déploiement sur GitHub Pages est automatique à chaque push sur `main` (`.github/workflows/deploy.yml`, publication sur la branche `gh-pages`).
