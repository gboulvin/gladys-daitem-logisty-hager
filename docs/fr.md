# Daitem / Logisty (Hager)

Alarmes Daitem e-Nova et Logisty : état de l'alarme, armement et capteurs, lus via le cloud Hager.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Daitem / Logisty (Hager)** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Saisissez l'e-mail et le mot de passe de votre compte de l'application Daitem / Logisty, puis utilisez **Tester la connexion**. L'intervalle de rafraîchissement est de 60 s par défaut (15 s minimum). L'intégration utilise uniquement le cloud : une connexion internet est nécessaire.

## Utilisation

L'intégration crée la centrale (un interrupteur _Alarme activée_, un indicateur _Alarme déclenchée_, la pile) et un appareil par capteur (ouverture, mouvement, fumée, pile). Ouvrez **Découverte** pour les ajouter à Gladys.

## Scènes et tableaux de bord

**Déclencheurs** : mode de l'alarme changé (filtre sur le nouveau mode), alarme déclenchée, centrale hors ligne. **Actions** : régler le mode de l'alarme (désactivée, partielle, activée) et rafraîchir l'état. **Widget** _État de l'alarme_ : mode, alarme et connexion de la centrale, avec boutons activer / partiel / désactiver.

## État

Le protocole du cloud Hager n'est pas public. Cette version contient tout le côté Gladys (appareils, scènes, widget) mais les appels au cloud ne sont pas encore implémentés : la connexion affiche une erreur tant qu'ils ne sont pas ajoutés dans `src/client.js`.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-daitem-logisty-hager/issues).
