# EventHub

EventHub est une application Angular standalone de démonstration pour découvrir les événements d'un campus, réserver des places et gérer les événements en tant qu'organisateur.

## Prérequis et installation

- Node.js compatible avec Angular CLI 22
- npm 11.19.0 (version indiquée par le projet)

```bash
npm ci
npm start
```

Ouvrir ensuite `http://localhost:4200`.

## Commandes utiles

```bash
npm test -- --watch=false
npm run build
```

## Comptes de démonstration

| Rôle | E-mail | Mot de passe |
| --- | --- | --- |
| Étudiant | `etudiant@iset.tn` | `etudiant123` |
| Organisateur | `club@iset.tn` | `club123` |

L'authentification est simulée côté client pour l'exercice et ne constitue pas une sécurité réelle. Il n'y a ni serveur d'authentification ni API.

## Fonctionnalités

| EF | Fonctionnalité | État |
| --- | --- | --- |
| EF-01 | Structure générale, navigation, header et footer différé | Terminée |
| EF-02 | Liste et cartes d'événements, catégories et favoris | Terminée |
| EF-03 | Recherche, filtres, tris et pipes | Terminée |
| EF-04 | Détail d'événement lazy-loadé | Terminée |
| EF-05 | Connexion de démonstration, rôles et guards | Terminée |
| EF-06 | Formulaire et traitement des réservations | Terminée |
| EF-07 | Mes réservations et annulation | Terminée |
| EF-08 | Création d'événement organisateur | Terminée |
| EF-09 | Page 404 lazy-loadée | Terminée |
| EF-10 | Persistance événements/réservations dans localStorage | Terminée (bonus localStorage uniquement) |

### Routes principales

| Route | Accès |
| --- | --- |
| `/evenements` | Public |
| `/evenements/:id` | Public |
| `/connexion` | Public |
| `/evenements/:id/reserver` | Utilisateur connecté |
| `/mes-reservations` | Utilisateur connecté |
| `/organisateur/nouveau` | Organisateur connecté |

Les autres URL affichent la page 404. Une tentative anonyme d'accès à une route protégée passe par `/connexion` et conserve la destination demandée. Un étudiant est redirigé vers la liste s'il tente d'accéder à une route organisateur.

## Persistance et limites connues

Les événements et réservations sont enregistrés dans le stockage local du navigateur. Les données restent propres à ce navigateur et à cet appareil; il n'y a pas de synchronisation entre utilisateurs ou appareils. Pour réinitialiser les données de démonstration, supprimer les clés `eventhub.evenements.v1` et `eventhub.reservations.v1` dans le stockage local du navigateur.

Le seul bonus EF-10 implémenté est la persistance localStorage. L'édition/suppression via un formulaire partagé, le dashboard organisateur et les recommandations différées ne sont pas inclus.

## Vérification finale

La suite automatisée comprend 14 tests couvrant la création de compte de démonstration, les guards, les validateurs, les parcours de réservation/création et la restauration des données persistées. Les tests ne portent pas actuellement les identifiants ET-01 à ET-11; ces identifiants doivent être rapprochés d'une grille de tests fournie séparément si une traçabilité formelle est requise.

Checklist de vérification manuelle :

1. Parcourir les événements, rechercher par titre/club, filtrer par catégorie et essayer les trois tris.
2. Ouvrir un détail valide, un identifiant inconnu et une URL inconnue.
3. En visiteur, saisir directement `/mes-reservations` puis se connecter et vérifier le retour à la destination.
4. Tester les deux comptes; confirmer qu'un étudiant ne peut pas ouvrir `/organisateur/nouveau`.
5. Soumettre une réservation avec des champs invalides, puis réserver et annuler; vérifier les places et le compteur.
6. Publier un événement avec une date future, puis vérifier sa présence dans le détail et la liste; essayer une date passée et une capacité décimale.
7. Recharger la page et vérifier la persistance événements/réservations.
8. Vérifier les vues à largeur mobile et ordinateur, et contrôler la console du navigateur.

Voir [docs/captures/CAPTURES_A_REALISER.md](./docs/captures/CAPTURES_A_REALISER.md) pour la liste des captures à produire manuellement. Aucun tag de version n'a été créé.
