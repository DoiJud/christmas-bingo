# Bingo de Crăciun pentru alergători

Joc multiplayer fără cronometru: bifezi replicile pe care le auzi, primul cu patru în linie câștigă.

- `index.html`: jocul. Replicile sunt în lista `QA`.
- `server.mjs`: serverul (Node 18+, fără pachete). Ține partidele în memorie 48 de ore și hotărăște cine a făcut primul bingo.

Pornire: `PORT=3000 node server.mjs` sau cu Dockerfile-ul. Dacă serverul repornește, fiecare telefon își retrimite cartonașul.
