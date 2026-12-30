# Sound Effects Credits

Chesspot uses real wooden chess piece foley sourced from [Freesound](https://freesound.org/).
The clips were high-pass filtered at 70 Hz, trimmed, peak-normalized, faded, re-encoded to compact mono MP3 (44.1 kHz, 64 kbps), saved under `sounds/`, and embedded as base64 data URIs in `game.js` so they work offline without extra server routes.

| In-game cue | Local file | Recording | Author | License | Source |
| --- | --- | --- | --- | --- | --- |
| `move` (and muted `invalid`) | `sounds/move.mp3` | *Piece Placement.mp3* — light snap of a chess piece placed on a wood board | el_boss | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://freesound.org/people/el_boss/sounds/546119/ |
| `capture` | `sounds/capture.mp3` | *Piece Capture.mp3* — louder piece capture recorded on a wood board | el_boss | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://freesound.org/people/el_boss/sounds/546120/ |
| `castle` (with `move`) | `sounds/slide.mp3` | *Piece Slide.mp3* — chess piece sliding on a board | el_boss | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://freesound.org/people/el_boss/sounds/546118/ |
| `check` | `sounds/check.mp3` | *GAMEBoard-Samsung Galaxy Smartphone, MCU_Chess, Piece, Place Onto Board, Single_Nicholas Judy_TDC* | Nicholas Judy / designerschoice | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://freesound.org/people/designerschoice/sounds/815629/ |
| `checkmate` | `sounds/checkmate.mp3` | *GAMEBoard-Samsung Galaxy Smartphone, CU_Chess, Piece, Knock Other Down_Nicholas Judy_TDC* | Nicholas Judy / designerschoice | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | https://freesound.org/people/designerschoice/sounds/815624/ |

## Changes made to CC BY 4.0 recordings
- High-pass filter at 70 Hz, leading/trailing silence trimmed (`check` capped at 320 ms, `checkmate` capped at 395 ms), peak normalization, short fade-in/out, converted to mono 44.1 kHz 64 kbps MP3.
