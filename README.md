# Dakar-Tech Wallet

Application de gestion financière (portefeuille, virements, prêts, score de solvabilité) développée dans le cadre du Projet Intégrateur Angular & Spring Boot — École 221, Licence 3 Informatique.

- **Back-end** : Spring Boot 4 (Java 21) — API REST, PostgreSQL, Spring Security + JWT, documentation Swagger/OpenAPI
- **Front-end** : Angular (standalone components, Signals, Reactive Forms) + Tailwind CSS v4

---

## 1. Prérequis

| Outil | Version conseillée |
|---|---|
| Java (JDK) | 21 |
| Node.js | 20+ |
| PostgreSQL | 14+ |
| Maven | fourni via le wrapper `mvnw` (pas d'installation nécessaire) |
| Angular CLI | 21+ (`npm install -g @angular/cli` si besoin) |

---

## 2. Lancer le back-end (Spring Boot)

### 2.1. Créer la base de données

```sql
CREATE DATABASE dakar_tech_wallet;
```

### 2.2. Configurer la connexion

Fichier `src/main/resources/application.yml` :

```yaml
server:
  port: 8080

spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/dakar_tech_wallet
    username: postgres
    password: postgres   # à adapter selon ton installation locale
    driver-class-name: org.postgresql.Driver
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true

jwt:
  secret: dakartechwallet-secret-key-a-changer-en-production-1234567890
  expiration-ms: 604800000   # 7 jours (pratique pour les démos/soutenance)

springdoc:
  swagger-ui:
    path: /swagger-ui.html
```

> Les tables (`utilisateurs`, `transactions`, `prets`, `echeances`) sont créées automatiquement au démarrage grâce à `ddl-auto: update`.

### 2.3. Démarrer l'application

Depuis le dossier du projet back-end :

```powershell
.\mvnw.cmd spring-boot:run
```

Ou directement depuis l'IDE (IntelliJ), en lançant la classe `DakarTechWalletApiApplication`.

### 2.4. Vérifier

- API disponible sur : `http://localhost:8080`
- Documentation Swagger : `http://localhost:8080/swagger-ui.html`

---

## 3. Lancer le front-end (Angular)

### 3.1. Installer les dépendances

Depuis le dossier du projet front-end :

```powershell
npm install
```

### 3.2. Vérifier l'URL de l'API

Fichier `src/app/constantes/consante.ts` :

```typescript
export const CONSTANTES = {
  BASE_URL: 'http://localhost:8080/api',
};
```

### 3.3. Démarrer l'application

```powershell
ng serve
```

- Front disponible sur : `http://localhost:4200`

---

## 4. Créer un compte administrateur

Par défaut, toute inscription via `/register` crée un compte `CLIENT`. Pour obtenir un compte `ADMIN` (nécessaire pour valider les prêts, suspendre des comptes, etc.) :

1. Inscris-toi normalement via l'interface (`http://localhost:4200/register`).
2. Passe ce compte en administrateur directement en base :

```sql
UPDATE utilisateurs
SET role = 'ADMIN'
WHERE email = 'ton_email_admin@test.com';
```

3. Reconnecte-toi avec ce compte : tu es automatiquement redirigé vers `/admin`.

---

## 5. Scénario de test recommandé (démo / soutenance)

1. Créer **deux comptes clients** (ex: Awa et Moussa) et **un compte admin**.
2. Se connecter en Awa → `POST /api/transactions/depot` (ou via un prêt validé) pour créditer son compte.
3. Effectuer un **virement** d'Awa vers Moussa → vérifier la recherche du bénéficiaire en temps réel et le refus si solde insuffisant.
4. Demander un **prêt** depuis le compte de Moussa.
5. Se connecter en **admin** → valider le prêt → vérifier que le compte de Moussa est crédité et qu'un échéancier est généré.
6. Rembourser une **échéance** (mensuel) puis tester le **remboursement total** sur un autre prêt.
7. Consulter le **tableau de bord admin** (utilisateurs actifs, volume financier total, prêts en retard) et la liste des utilisateurs (score de solvabilité, suspension de compte).

---

## 6. Structure des projets

```
dakar-tech-wallet-api/        (back-end Spring Boot)
├── src/main/java/sn/ecole221/dakar_tech_wallet_api/
│   ├── config/          Sécurité, OpenAPI, CORS, planification des tâches
│   ├── security/        JWT (génération, filtre, UserDetails)
│   ├── entity/           Entités JPA (Utilisateur, Transaction, Pret, Echeance) + enums
│   ├── repository/      Interfaces Spring Data JPA
│   ├── dto/             Objets de requête/réponse (request/ et response/)
│   ├── service/         Logique métier
│   ├── controller/      Contrôleurs REST
│   └── exception/       Gestion centralisée des erreurs
└── src/main/resources/application.yml

dakar-wallet-front-angular/   (front-end Angular)
├── src/app/
│   ├── core/
│   │   ├── guards/       authGuard, adminGuard
│   │   └── interceptors/ authInterceptor (JWT), errorInterceptor (401/403)
│   ├── models/           Interfaces TypeScript alignées sur les DTOs du back
│   ├── services/         Appels HTTP (@Injectable) : auth, compte, transaction, pret, admin
│   ├── components/       Composants réutilisables (ex: transaction-form)
│   ├── pages/            login, register, dashboard, prets, admin
│   └── constantes/       URL de l'API
```
Faty Rokhy Niasse