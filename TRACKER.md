# TabVault — Tracker

## Infos generales

| Champ | Valeur |
|-------|--------|
| Nom | TabVault - Save & Restore Tab Groups |
| Package | `@cleanlayer/tabvault` |
| Categorie Store | Productivity |
| Date de creation | 2026-05-25 |
| Derniere mise a jour | 2026-05-25 |
| Version actuelle | 0.1.0 |
| Statut | En dev |
| Manifest | V3 |
| URL Store | — |

---

## Historique des versions

### v0.1.0 — 2026-05-25 (initial release)

**Statut :** En developpement.

**Fonctionnalites incluses :**
- Save all tab groups in current window (one click)
- Save individual tab group
- Restore saved group (creates new tabs + group)
- List all saved groups with color, title, tab count, relative time
- Expand group to see individual tabs
- Delete saved groups
- Search across saved groups (title, tab title, URL)
- Auto-save (optional, configurable interval: 5/10/15/30 min)
- Badge counter (saved groups count)
- Duplicate detection (Jaccard similarity on URLs)
- Import/export JSON backup
- Close original tabs on restore (optional)
- Onboarding on first install
- Zero data collection — everything local

**Assets a livrer :**
- [ ] Code source builde (dist/)
- [ ] ZIP pour le Store (tabvault.zip)
- [ ] Screenshots Store (0/5)
- [x] Listing Store (STORE_LISTING.md)
- [x] Privacy policy (PRIVACY.md)

**Problemes connus :** Aucun.

---

## Retours clients

> Section la plus importante. Chaque retour doit etre enregistre ici des reception.
> Sources : avis Chrome Web Store, emails, reseaux sociaux, GitHub issues.

### Synthese

| Metrique | Valeur |
|----------|--------|
| Note moyenne | — |
| Nombre d'avis | 0 |
| Avis positifs (4-5) | 0 |
| Avis negatifs (1-2) | 0 |
| Bugs remontes | 0 |
| Features demandees | 0 |

### Avis detailles

<!-- Format pour chaque avis :
### [stars] — [Date] — [Pseudo ou "Anonyme"]
**Source :** Chrome Web Store / Email / Twitter / Reddit
**Contenu :** "..."
**Action :** Aucune / Bug a corriger / Feature a considerer / Repondu le [date]
-->

_Aucun avis pour le moment — extension pas encore publiee._

### Bugs remontes par les utilisateurs

| Date | Source | Description | Severite | Statut | Corrige en |
|------|--------|-------------|----------|--------|------------|
| — | — | — | — | — | — |

### Features demandees par les utilisateurs

| Date | Source | Demande | Votes/Mentions | Statut | Implemente en |
|------|--------|---------|----------------|--------|---------------|
| — | — | — | — | — | — |

---

## Sante technique

| Check | Statut | Derniere verification |
|-------|--------|-----------------------|
| Build sans erreur | OK | 2026-05-25 |
| Tests unitaires passent | OK (39/39) | 2026-05-25 |
| Biome lint 0 warning | OK | 2026-05-25 |
| TypeScript 0 erreur | OK | 2026-05-25 |
| Manifest V3 valide | OK | 2026-05-25 |
| Taille ZIP < 50KB | OK (~22 KB) | 2026-05-25 |

---

## Kill metrics

> Regles strictes. Si les seuils ne sont pas atteints, on arrete d'investir du temps dev et on pivote.

### Seuils de traction

| Deadline | Metrique | Seuil minimum | Action si echec |
|----------|----------|---------------|-----------------|
| Semaine 2 | Installs organiques | > 0 | Verifier SEO listing, titre, screenshots |
| Semaine 4 | Installs cumules | >= 100 | Si < 100 : revoir listing + keywords. Si 0 : envisager kill |
| Semaine 8 | Installs cumules | >= 300-500 | Si < 300 : pas de nouvelles features, focus acquisition |
| Semaine 8 | Reviews | >= 3 positives | Si 0 reviews : probleme d'engagement ou d'onboarding |
| Semaine 12 | Weekly users | Croissance stable | Si en decline : probleme produit ou retention |
| Semaine 12 | Signal revenu | Premier paiement Pro | Si 0 : revoir pricing ou valeur Pro |

### Diagnostic par symptome

| Symptome | Diagnostic probable | Action |
|----------|---------------------|--------|
| Impressions Store faibles | Mauvais SEO / titre / categorie | Revoir keywords, titre, description |
| Impressions OK mais peu d'installs | Listing pas convaincant | Revoir screenshots, description, reviews |
| Installs OK mais uninstalls eleves | Probleme produit ou onboarding | Analyser feedback, simplifier onboarding |
| Usage OK mais 0 paiement | Paywall mal place ou valeur Pro floue | Revoir ce qui est Pro vs Free |
| Reviews negatives recurrentes | Bug ou UX confuse | Corriger en priorite absolue |

### Metriques Store a suivre

| Metrique | Source | Frequence |
|----------|--------|-----------|
| Impressions | Chrome Web Store dashboard | Hebdo |
| Installs / Uninstalls | Chrome Web Store dashboard | Hebdo |
| Weekly users | Chrome Web Store dashboard | Hebdo |
| Conversion impression → install | Calcul (installs / impressions) | Hebdo |
| Note moyenne | Chrome Web Store | Continue |
| Reviews | Chrome Web Store | Continue |

### Suivi hebdomadaire

<!-- Remplir chaque semaine apres publication -->

| Semaine | Date | Impressions | Installs | Uninstalls | Weekly users | Reviews | Note |
|---------|------|-------------|----------|------------|--------------|---------|------|
| S1 | — | — | — | — | — | — | — |
| S2 | — | — | — | — | — | — | — |
| S3 | — | — | — | — | — | — | — |
| S4 | — | — | — | — | — | — | — |
| S5 | — | — | — | — | — | — | — |
| S6 | — | — | — | — | — | — | — |
| S7 | — | — | — | — | — | — | — |
| S8 | — | — | — | — | — | — | — |
| S9 | — | — | — | — | — | — | — |
| S10 | — | — | — | — | — | — | — |
| S11 | — | — | — | — | — | — | — |
| S12 | — | — | — | — | — | — | — |

---

## Notes

- ~~Icons placeholder~~ — vrais icons TabVault en place (16/32/48/128px)
- Screenshots Store a creer avant soumission
