# Runners' Christmas bingo on squadvi.be

Needs Node 18 or newer. No packages to install.

1. Copy `index.html` and `server.mjs` to the server.
2. Run `PORT=3000 node server.mjs` (or build the Dockerfile).
3. Point `bingo.squadvi.be` at it with HTTPS. With Caddy that is:

       bingo.squadvi.be {
           reverse_proxy localhost:3000
       }

4. Open the address, create a game and send friends the invite. Nobody needs an account.

Scores live in memory: a restart clears the scoreboard, and each phone puts its own score back at its next correct or wrong tap.
Plain web hosting without Node also works with `index.html` alone, but without live scores.
