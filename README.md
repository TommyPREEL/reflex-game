# Reflex — jeu de reflexe multijoueur

Un point lumineux s'allume au hasard : le premier joueur a appuyer sur
**Espace** gagne la manche. Lobby avec liste des rooms, gestion des
deconnexions/reconnexions, et un maitre de room qui relance les manches.

## Architecture

```
reflex-game/
├── server/          Node.js + Express + Socket.IO (etat du jeu, en memoire)
│   └── src/
│       ├── config.js
│       ├── index.js                 point d'entree HTTP + Socket.IO
│       ├── socketEvents.js          noms d'evenements partages
│       ├── rooms/
│       │   ├── Player.js
│       │   ├── Room.js              logique de manche (countdown, reactions, score)
│       │   └── RoomManager.js       creation/liste des rooms
│       └── handlers/
│           └── registerSocketHandlers.js
│
├── client/          React (Vite) + socket.io-client
│   └── src/
│       ├── context/SocketContext.jsx   connexion socket + etat partage
│       ├── hooks/usePlayerId.js        identite persistante (localStorage)
│       ├── pages/Lobby.jsx
│       ├── pages/GameRoom.jsx
│       └── components/
│           ├── RoomList.jsx
│           ├── CreateRoomModal.jsx
│           ├── PlayerList.jsx
│           └── ReflexArena.jsx         le disque qui s'illumine
│
└── docker-compose.yml
```

## Deconnexions / reconnexions

Chaque joueur possede un identifiant persistant (`playerId`, genere une fois
et stocke en `localStorage`), independant du `socket.id` qui change a chaque
reconnexion. A la connexion, le client envoie `identify` avec ce `playerId`.

Si un joueur perd la connexion (perte reseau, onglet mis en veille...), le
serveur le marque `disconnected` mais le conserve dans la room pendant
`RECONNECT_GRACE_MS` (30s par defaut). S'il revient dans ce delai (meme
`playerId`), il retrouve sa place, son nombre de victoires et son statut
d'hote le cas echeant. Passe ce delai, il est retire de la room et l'hote
est reassigne si necessaire.

## Deroulement d'une manche

1. L'hote (premier joueur a avoir cree/rejoint la room, ou reassigne si
   l'hote quitte) clique sur **Lancer la manche**.
2. Le serveur attend un delai aleatoire (2 a 6s) — statut `countdown`. Toute
   pression sur Espace pendant cette phase est un **faux depart**.
3. Le serveur allume le point (`live`) et horodate ce moment.
4. Chaque pression sur Espace est chronometree cote serveur (temps de
   reception - horodatage de l'allumage), ce qui evite les biais lies a
   l'horloge de chaque client.
5. Des que tous les joueurs connectes ont reagi (ou apres un timeout de 5s),
   le serveur calcule le gagnant, incremente son score, et diffuse le
   resultat (`result`).
6. L'hote peut relancer une nouvelle manche quand il le souhaite.

## Lancer en local (sans Docker)

```bash
# Terminal 1
cd server
npm install
npm run dev

# Terminal 2
cd client
npm install
npm run dev
```

Le client attend le serveur sur `http://localhost:4000` (configurable via
`VITE_SERVER_URL`).

## Lancer avec Docker Compose

```bash
cp .env.example .env   # optionnel, pour personnaliser les URLs
docker compose up --build
```

- Client : http://localhost:5173
- Serveur : http://localhost:4000 (endpoint `/health` pour le healthcheck)

## Pistes d'amelioration

- Persistance des rooms dans Redis pour supporter plusieurs instances serveur.
- Tests automatises (Vitest cote client, Node test runner cote serveur).
- Historique des manches et classement general par room.
