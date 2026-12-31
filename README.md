# Infernal Fighters

A 3D dark fantasy fighting game that runs in the browser, on computers and phones, and works offline once installed.

**Play:** https://gutomadon.github.io/infernal-fighters/

The game texts are in Brazilian Portuguese.

## The game

* 20 fighters, each with a unique moveset, super power, finisher, arena, music and ending
* A tower of 10 random opponents, with Pyrothax waiting at the top
* A boss battle in four phases that transform the arena
* Four difficulty levels, from Fácil to Impossível
* Best of three rounds, with no blood or gore

## Controls

| Action | Keyboard | Phone |
| --- | --- | --- |
| Move | W A S D or arrows | Drag on the left side |
| Light attack | J | Leve |
| Kick | K | Chute |
| Heavy attack | L | Forte |
| Special | U | Especial |
| Super power | I, with the bar full | Superpoder |
| Dodge | Space and a direction | Esquiva |
| Guard and parry | Hold Shift | Defesa |
| Finisher | F, when the opponent is dazed | Finalizar |
| Pause | Esc or P | Pause button |

## Play offline

1. Open the link above.
2. iPhone: open it in Safari, tap Share, then Add to Home Screen. Android: open the Chrome menu, then Install app.
3. Open the game from the new icon, tap **Jogar sem internet** and wait for the download (about 85 MB on phones and 152 MB on computers).

After that the game opens and runs with no connection.

## Picture settings

**Ajustes** has three options: Econômica (30 frames per second, cooler phone and longer battery), Automática (adapts to the device) and Máxima.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Code

Plain JavaScript and Three.js, with no build step.

| File | Content |
| --- | --- |
| `js/core.js` | Loading, offline storage and shared helpers |
| `js/world.js` | Effects, screen pipeline and picture settings |
| `js/hero.js`, `js/cast.js` | Skeleton, animation, cloth and the fighters |
| `js/fight.js`, `js/flow.js` | Combat rules, opponents and rounds |
| `js/arenas.js`, `js/places*.js` | The arenas |
| `js/powers*.js`, `js/finish.js` | Super powers and finishers |
| `js/tower.js`, `js/boss.js`, `js/story.js` | Tower, boss battle and final scene |
| `js/audio.js`, `js/music.js` | Sound effects and music, synthesized in code |
| `sw.js` | Offline support |

## Credits

Created by [GUTOMADON](https://github.com/GUTOMADON).

Third party material is listed in [THIRD_PARTY.md](THIRD_PARTY.md).
