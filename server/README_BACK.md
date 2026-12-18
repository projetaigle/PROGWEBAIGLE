## A installer

- php 8.6.0 
https://www.php.net/downloads.php?os=linux&osvariant=windows-downloads&version=8.6

- composer
https://getcomposer.org/download/

- symfony
https://symfony.com/download

## A checker
**Toutes les commandes listées dessous se lancent dans le dossier PROGWEBAIGLE/server/**

lancer la commande 
```symfony check:requirements```
avant de lancer le projet et installer ce qu'il vous manque.

## Connexion à Supabase

Depuis le dossier `server/` :

1. Installer les dépendances et vérifier le pilote PostgreSQL :
   ```powershell
   composer install
   php -m | findstr /I "pdo_pgsql"
   ```
   Si aucune ligne n’apparaît, ouvrir le `php.ini` indiqué par `php --ini` et retirer le `;` devant `extension=pdo_pgsql`.
2. Créer `.env.local` et y mettre l’URL Session Pooler :
   ```dotenv
   DATABASE_URL="postgresql://postgres.qtpymtffjvelmeenyosr:MOT_DE_PASSE@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
   ```
   Remplacer `MOT_DE_PASSE` par le mot de passe PostgreSQL. `.env.local` est ignoré par Git : ne pas le commit.
3. Vérifier la connexion :
   ```powershell
   php bin/console dbal:run-sql "SELECT 1"
   ```
   Le résultat doit contenir `1`. Ce test ne crée aucune table.

## Commandes à utiliser
lancer le back : ```symfony server:start```
