// This file has the music of each world. It contains only data, and `music.js` plays it.
// All the songs have the same tempo and the same number of bars, so the moves are always on the beat.
//
// A part has these layers:
// - `chords`: one name for each bar. The list repeats.
// - `tune`: 8 notes (MIDI numbers) for each bar. 0 is a rest. The list repeats, so 8 bars in a part of 12 give the form A B A.
// - `lead`: the instrument of the tune. `echo` is the volume of its echo.
// - `bass`: an instrument and a pattern. r is the root, 5 is the fifth, and o is the octave.
// - `comp`: an instrument, a pattern, and a volume. A digit is one note of the chord, and * is the full chord.
// - `pad`: an instrument that holds the chord, and a volume.
// - `drums`: a pattern of 16 steps for each drum. X is loud, x is normal, o is soft.
// - `bed` and `call`: the sounds of the place. A call plays only in a bar without an announcement.

// The first number is the root.
export const CHORDS = {
  C: [48, 52, 55], Db: [49, 53, 56], F: [41, 45, 48], G: [43, 47, 50],
  Em: [40, 43, 47], Fm: [41, 44, 48], Am: [45, 48, 52], Bbm: [46, 49, 53], Dm: [50, 53, 57],
  Cmaj7: [48, 52, 55, 59], Dm7: [50, 53, 57, 60], Em7: [40, 43, 47, 50], Fmaj7: [41, 45, 48, 52], G7: [43, 47, 50, 53], Am7: [45, 48, 52, 55],
  B7: [47, 51, 54, 57], Adim: [45, 48, 51, 54], // the dark chords for Halloween
  C5: [48, 55, 60], // no third: an open sound for the desert
};

const FOUR = 'x...x...x...x...';
const HALF = 'x.......x.......';
const BACK = '....x.......x...';
const OFF = '..x...x...x...x.';
const EIGHTHS = 'x.o.x.o.x.o.x.o.';
const SIXTEENTHS = 'xoxoxoxoxoxoxoxo';

// `key` moves the song up or down, in half tones. The announcements use the notes C, E, and G.
// Thus each key must have these three notes in its scale.
export const SOUNDTRACKS = {
  // Lava Jungle: wooden instruments and hand drums. The volcano adds big drums and a deep rumble.
  jungle: {
    key: 0,
    fill: ['lowConga', 'highConga'],
    parts: {
      intro: {
        chords: ['Am', 'Am', 'F', 'G'], lead: 'marimba', echo: 0.25,
        tune: [[69, 0, 72, 0, 76, 0, 0, 0], [0, 0, 76, 74, 72, 0, 69, 0], [69, 0, 72, 0, 77, 0, 0, 0], [0, 0, 79, 77, 74, 0, 71, 0]],
        bass: ['logdrum', 'r..r..5.'],
        comp: ['kalimba', '0..2..1.3..2..1.', 0.5],
        drums: { kick: HALF, lowConga: 'x.....o.x.....o.', highConga: '....x..o....x.xo', shaker: OFF },
        call: 'parrot',
      },
      river: {
        chords: ['C', 'G', 'Am', 'F'], lead: 'marimba',
        tune: [
          [76, 0, 79, 0, 76, 74, 72, 0], [74, 0, 74, 76, 74, 0, 71, 0], [72, 0, 76, 0, 81, 79, 76, 0], [77, 0, 76, 74, 72, 0, 74, 0],
          [79, 0, 0, 76, 79, 0, 84, 0], [83, 0, 0, 79, 74, 0, 79, 0], [81, 0, 0, 76, 81, 0, 79, 0], [77, 0, 76, 0, 74, 0, 0, 0],
        ],
        bass: ['logdrum', 'r..ro.5.'],
        comp: ['kalimba', '0..2..1.3..2..1.', 0.6],
        drums: { kick: FOUR, clap: BACK, lowConga: '......x.......xo', highConga: '..x.x..o..x.x...', shaker: EIGHTHS },
        bed: 'water', call: 'parrot',
      },
      caves: {
        chords: ['Am', 'G', 'F', 'Em'], lead: 'panflute', echo: 0.4,
        tune: [
          [69, 0, 0, 72, 0, 0, 76, 0], [74, 0, 0, 71, 0, 0, 67, 0], [69, 0, 0, 72, 0, 0, 77, 0], [76, 0, 0, 71, 0, 0, 0, 0],
          [81, 0, 0, 79, 0, 0, 76, 0], [79, 0, 0, 74, 0, 0, 71, 0], [77, 0, 0, 76, 0, 0, 72, 0], [71, 0, 0, 74, 0, 0, 76, 0],
        ],
        bass: ['logdrum', 'r..r..r.'],
        comp: ['kalimba', '0.....3.....2...', 0.5],
        drums: { taiko: 'x.....o.x.......', lowConga: 'x...x...x...x.x.', highConga: '..o...x...o...xo', shaker: OFF },
      },
      volcano: {
        chords: ['Am', 'Em', 'F', 'G'], lead: 'marimba',
        tune: [
          [81, 0, 81, 79, 76, 0, 72, 74], [76, 0, 76, 74, 71, 0, 67, 71], [77, 0, 77, 76, 72, 0, 69, 72], [74, 76, 79, 0, 83, 0, 79, 0],
          [84, 0, 84, 83, 81, 0, 76, 0], [79, 0, 76, 0, 71, 0, 76, 79], [81, 0, 79, 77, 72, 0, 77, 0], [79, 0, 83, 0, 86, 0, 83, 0],
        ],
        bass: ['logdrum', 'rrorrro5'],
        comp: ['marimba', '0.120.120.120.12', 0.35],
        pad: ['strings', 1],
        drums: { kick: FOUR, taiko: 'X..x..x.X..x..xx', clap: BACK, highConga: '..x...xo..x...xo', shaker: SIXTEENTHS },
        bed: 'rumble',
      },
      finale: {
        chords: ['C', 'F', 'G', 'C'], lead: 'marimba',
        tune: [[84, 0, 79, 79, 84, 0, 79, 0], [81, 0, 77, 77, 81, 0, 84, 0], [83, 0, 79, 79, 83, 0, 86, 0], [84, 0, 79, 0, 84, 0, 0, 0]],
        bass: ['logdrum', 'r.oro.5o'],
        comp: ['kalimba', '0.1.2.3.2.1.2.1.', 0.7],
        pad: ['strings', 0.8],
        drums: { kick: FOUR, clap: BACK, taiko: HALF, lowConga: '......x...x...xo', highConga: '..xox..o..x.x.x.', shaker: SIXTEENTHS },
        call: 'parrot',
      },
    },
  },

  // Shopping Mall: elevator music that becomes disco. The toy shop has a small toy piano.
  mall: {
    key: -5,
    fill: ['snare', 'clap'],
    parts: {
      intro: {
        chords: ['Cmaj7', 'Am7', 'Dm7', 'G7'], lead: 'epiano', echo: 0.3,
        tune: [[79, 0, 76, 0, 72, 0, 0, 0], [76, 0, 79, 0, 81, 0, 79, 0], [77, 0, 74, 0, 72, 0, 74, 0], [77, 0, 74, 0, 71, 0, 0, 0]],
        bass: ['funkbass', 'r..r5...'],
        comp: ['epiano', '....*.......*...', 0.45],
        pad: ['strings', 0.7],
        drums: { kick: FOUR, brush: BACK, shaker: EIGHTHS },
        call: 'till',
      },
      hall: {
        chords: ['Cmaj7', 'Am7', 'Dm7', 'G7', 'Fmaj7', 'Em7', 'Dm7', 'G7'], lead: 'organ',
        tune: [
          [76, 0, 0, 76, 79, 0, 83, 0], [81, 0, 79, 0, 76, 0, 0, 0], [77, 0, 0, 77, 81, 0, 84, 0], [83, 0, 81, 0, 79, 0, 0, 0],
          [81, 0, 84, 0, 81, 0, 76, 0], [79, 0, 83, 0, 79, 0, 74, 0], [77, 0, 81, 0, 77, 0, 74, 0], [79, 0, 77, 0, 74, 0, 71, 0],
        ],
        bass: ['funkbass', 'r.oror5o'],
        comp: ['epiano', '..*...*...*..*..', 0.5],
        drums: { kick: FOUR, snare: BACK, openHat: OFF, shaker: SIXTEENTHS },
        call: 'till',
      },
      toys: {
        chords: ['F', 'C', 'G', 'C'], lead: 'toypiano',
        tune: [
          [81, 0, 77, 0, 81, 0, 77, 0], [79, 0, 76, 0, 72, 0, 0, 0], [74, 0, 77, 0, 74, 0, 71, 0], [72, 0, 76, 0, 72, 0, 0, 0],
          [77, 79, 81, 0, 77, 0, 0, 0], [76, 77, 79, 0, 76, 0, 0, 0], [74, 76, 77, 0, 79, 0, 77, 0], [76, 0, 74, 0, 72, 0, 0, 0],
        ],
        bass: ['pizzicato', 'r...5...'],
        comp: ['pizzicato', '..*...*...*...*.', 0.6],
        drums: { kick: HALF, brush: BACK, shaker: OFF },
      },
      sale: {
        chords: ['Am7', 'Fmaj7', 'Cmaj7', 'G7', 'Dm7', 'G7', 'Cmaj7', 'Am7'], lead: 'brass',
        tune: [
          [81, 81, 0, 79, 81, 0, 84, 0], [81, 81, 0, 79, 77, 0, 72, 0], [79, 79, 0, 76, 79, 0, 84, 0], [83, 83, 0, 81, 79, 0, 74, 0],
          [77, 77, 0, 81, 84, 0, 81, 0], [83, 83, 0, 79, 86, 0, 83, 0], [84, 84, 0, 79, 76, 0, 79, 0], [81, 0, 79, 0, 76, 0, 0, 0],
        ],
        bass: ['funkbass', 'rorororo'],
        comp: ['epiano', '..*..*..*..*..*.', 0.5],
        pad: ['strings', 0.9],
        drums: { kick: FOUR, clap: BACK, snare: BACK, openHat: OFF, shaker: SIXTEENTHS },
      },
      finale: {
        chords: ['Cmaj7', 'Am7', 'Dm7', 'G7'], lead: 'brass',
        tune: [[84, 0, 79, 0, 84, 84, 0, 79], [81, 0, 76, 0, 81, 81, 0, 76], [77, 0, 81, 0, 84, 84, 0, 81], [83, 0, 86, 0, 83, 0, 79, 0]],
        bass: ['funkbass', 'rorororo'],
        comp: ['organ', '..*...*...*..*..', 0.45],
        pad: ['strings', 0.9],
        drums: { kick: FOUR, clap: BACK, snare: BACK, openHat: OFF, shaker: SIXTEENTHS },
        call: 'till',
      },
    },
  },

  // Snow Ride: bells and sleigh bells. The ice cave is almost empty, and the northern lights shine.
  snow: {
    key: 7,
    fill: ['jingle', 'snare'],
    parts: {
      intro: {
        chords: ['C', 'C', 'F', 'G'], lead: 'bell', echo: 0.3,
        tune: [[79, 0, 0, 0, 76, 0, 0, 0], [79, 0, 0, 0, 84, 0, 0, 0], [81, 0, 0, 0, 77, 0, 0, 0], [79, 0, 77, 0, 74, 0, 0, 0]],
        bass: ['softbass', 'r...5...'],
        pad: ['choir', 0.8],
        drums: { kick: HALF, jingle: EIGHTHS },
        bed: 'wind',
      },
      forest: {
        chords: ['C', 'F', 'G', 'C', 'Am', 'Em', 'F', 'G'], lead: 'bell',
        tune: [
          [67, 0, 72, 0, 74, 0, 76, 0], [77, 0, 76, 74, 72, 0, 69, 0], [71, 0, 74, 0, 77, 0, 74, 0], [76, 0, 74, 72, 72, 0, 0, 0],
          [76, 0, 76, 0, 81, 0, 79, 0], [79, 0, 76, 0, 71, 0, 0, 0], [72, 0, 77, 0, 81, 0, 79, 77], [79, 0, 77, 0, 74, 0, 0, 0],
        ],
        bass: ['softbass', 'r...5...'],
        comp: ['pizzicato', '..*...*...*...*.', 0.65],
        drums: { kick: HALF, brush: BACK, jingle: 'X.o.x.o.X.o.x.oo' },
        bed: 'wind',
      },
      icecave: {
        chords: ['Am', 'Em', 'F', 'C'], lead: 'bell', echo: 0.55,
        tune: [
          [76, 0, 0, 0, 81, 0, 0, 0], [79, 0, 0, 0, 76, 0, 0, 0], [77, 0, 0, 0, 81, 0, 84, 0], [79, 0, 0, 0, 76, 0, 0, 0],
          [84, 0, 0, 0, 81, 0, 0, 0], [79, 0, 0, 0, 83, 0, 0, 0], [81, 0, 0, 0, 77, 0, 72, 0], [76, 0, 0, 0, 79, 0, 0, 0],
        ],
        bass: ['softbass', 'r.......'],
        pad: ['glass', 1.4],
        drums: { kick: HALF, jingle: FOUR, brush: '....o.......o...' },
        call: 'icicle',
      },
      aurora: {
        chords: ['Am', 'F', 'C', 'G', 'F', 'G', 'Am', 'G'], lead: 'bell', echo: 0.2,
        tune: [
          [81, 0, 84, 0, 83, 81, 79, 0], [81, 0, 77, 0, 72, 0, 77, 0], [79, 0, 84, 0, 83, 81, 79, 0], [79, 0, 83, 0, 86, 0, 83, 0],
          [84, 0, 0, 81, 77, 0, 81, 0], [83, 0, 0, 79, 74, 0, 79, 0], [81, 0, 0, 84, 88, 0, 84, 0], [83, 0, 81, 0, 79, 0, 0, 0],
        ],
        bass: ['softbass', 'rrrrrrrr'],
        comp: ['celesta', '0123543201235432', 0.4],
        pad: ['choir', 1.1],
        drums: { kick: FOUR, snare: BACK, jingle: SIXTEENTHS },
      },
      finale: {
        chords: ['C', 'Am', 'F', 'G'], lead: 'bell',
        tune: [[84, 0, 84, 0, 83, 0, 84, 0], [81, 0, 81, 0, 79, 0, 76, 0], [77, 0, 81, 0, 84, 0, 81, 0], [83, 0, 79, 0, 86, 0, 83, 0]],
        bass: ['softbass', 'r.5.r.5.'],
        comp: ['pizzicato', '..*...*...*...*.', 0.75],
        pad: ['choir', 0.9],
        drums: { kick: FOUR, clap: BACK, jingle: SIXTEENTHS },
        call: 'icicle',
      },
    },
  },

  // Fruit Garden: a ukulele and a whistle in the sun. The farm has a banjo and a fiddle.
  garden: {
    key: 5,
    fill: ['snare', 'brush'],
    parts: {
      intro: {
        chords: ['C', 'F', 'C', 'G'], lead: 'whistle',
        tune: [[79, 0, 76, 0, 79, 0, 84, 0], [81, 0, 77, 0, 81, 0, 0, 0], [79, 0, 76, 0, 72, 0, 76, 0], [74, 0, 0, 0, 79, 0, 0, 0]],
        bass: ['upright', 'r...5...'],
        comp: ['ukulele', '*...*.*...*.*.*.', 0.5],
        drums: { kick: HALF, brush: BACK, shaker: OFF },
        call: 'songbird',
      },
      orchard: {
        chords: ['C', 'C', 'G', 'C', 'F', 'C', 'G', 'C'], lead: 'whistle',
        tune: [
          [72, 0, 76, 76, 79, 0, 76, 0], [72, 0, 76, 76, 79, 0, 0, 0], [74, 0, 77, 77, 79, 0, 77, 0], [76, 0, 74, 0, 72, 0, 0, 0],
          [81, 0, 81, 0, 77, 0, 81, 0], [79, 0, 76, 0, 72, 0, 0, 0], [74, 0, 74, 76, 77, 0, 74, 0], [76, 0, 74, 0, 72, 0, 0, 0],
        ],
        bass: ['upright', 'r...5...'],
        comp: ['ukulele', '*...*.*...*.*.*.', 0.55],
        drums: { kick: HALF, clap: BACK, shaker: EIGHTHS },
        call: 'songbird',
      },
      balloons: {
        chords: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C'], lead: 'melodica', echo: 0.3,
        tune: [
          [72, 0, 77, 0, 81, 0, 84, 0], [83, 0, 0, 81, 79, 0, 0, 0], [71, 0, 76, 0, 79, 0, 83, 0], [81, 0, 0, 79, 76, 0, 0, 0],
          [77, 0, 0, 81, 86, 0, 0, 0], [83, 0, 0, 79, 74, 0, 0, 0], [76, 0, 0, 79, 84, 0, 0, 0], [79, 0, 0, 76, 72, 0, 0, 0],
        ],
        bass: ['upright', 'r.....5.'],
        comp: ['ukulele', '0.1.2.3.4.3.2.1.', 0.8],
        pad: ['choir', 0.6],
        drums: { kick: HALF, brush: 'o...x...o...x...', shaker: OFF },
        bed: 'wind',
      },
      farm: {
        chords: ['C', 'F', 'C', 'G', 'F', 'C', 'G', 'C'], lead: 'fiddle',
        tune: [
          [79, 76, 79, 76, 79, 0, 84, 0], [81, 77, 81, 77, 81, 0, 84, 0], [79, 76, 79, 76, 72, 0, 76, 0], [74, 76, 77, 76, 74, 0, 79, 0],
          [81, 0, 84, 81, 77, 0, 81, 0], [79, 0, 84, 79, 76, 0, 79, 0], [74, 76, 77, 79, 81, 79, 77, 74], [76, 0, 74, 0, 72, 0, 0, 0],
        ],
        bass: ['upright', 'r.5.r.5.'],
        comp: ['banjo', '0213021302130213', 0.6],
        drums: { kick: HALF, snare: BACK, brush: 'x.oox.oox.oox.oo' },
      },
      finale: {
        chords: ['C', 'F', 'C', 'G'], lead: 'fiddle',
        tune: [[84, 79, 76, 79, 84, 0, 84, 0], [81, 77, 81, 84, 81, 0, 77, 0], [79, 76, 79, 84, 79, 0, 76, 0], [74, 76, 77, 79, 83, 0, 79, 0]],
        bass: ['upright', 'r.5.r.5.'],
        comp: ['banjo', '0213021302130213', 0.7],
        drums: { kick: FOUR, clap: BACK, brush: 'x.oox.oox.oox.oo' },
        call: 'songbird',
      },
    },
  },

  // Ancient Egypt: the oud, the ney, and the darbuka. The scale is Hijaz, which has a small second step and a large third step.
  egypt: {
    key: 0,
    fill: ['dum', 'tek'],
    parts: {
      intro: {
        chords: ['C5', 'C5', 'Db', 'C'], lead: 'oud', echo: 0.3,
        tune: [[72, 0, 0, 0, 73, 0, 76, 0], [72, 73, 76, 0, 73, 0, 72, 0], [73, 0, 77, 0, 80, 0, 77, 0], [79, 77, 76, 73, 72, 0, 0, 0]],
        pad: ['drone', 1],
        drums: { dum: HALF, tek: 'o...x...o...x.o.', shaker: OFF },
        bed: 'wind',
      },
      desert: {
        chords: ['C', 'Db', 'C', 'Fm', 'Fm', 'Bbm', 'Db', 'C'], lead: 'oud',
        tune: [
          [72, 0, 73, 76, 77, 0, 76, 0], [77, 0, 76, 73, 73, 0, 0, 0], [76, 0, 77, 79, 80, 0, 79, 0], [77, 0, 76, 73, 72, 0, 0, 0],
          [80, 0, 77, 80, 84, 0, 80, 0], [82, 0, 80, 77, 73, 0, 77, 0], [80, 0, 77, 76, 73, 0, 77, 0], [76, 0, 73, 0, 72, 0, 0, 0],
        ],
        bass: ['upright', 'r..r5...'],
        pad: ['drone', 0.8],
        // This rhythm is the maqsum: dum tek, tek dum, tek.
        drums: { dum: 'x.......x.......', tek: '..x.o.x..oo.x.oo', zill: BACK, shaker: OFF },
        bed: 'wind',
      },
      pyramid: {
        chords: ['C5', 'C5', 'Db', 'C5', 'Db', 'C5', 'Bbm', 'C5'], lead: 'ney', echo: 0.45,
        tune: [
          [79, 0, 0, 80, 79, 0, 76, 0], [76, 0, 0, 77, 76, 0, 73, 0], [73, 0, 0, 77, 80, 0, 77, 0], [79, 0, 77, 0, 76, 0, 0, 0],
          [85, 0, 0, 84, 80, 0, 77, 0], [79, 0, 0, 76, 72, 0, 0, 0], [82, 0, 0, 80, 77, 0, 73, 0], [72, 0, 73, 0, 76, 0, 0, 0],
        ],
        comp: ['oud', '0.......1.....2.', 0.5],
        pad: ['drone', 1.2],
        drums: { dum: 'X.....o.x.......', tek: '....x.......x..o', zill: 'x...............' },
      },
      nile: {
        chords: ['C', 'Db', 'Fm', 'C', 'Fm', 'C', 'Db', 'C'], lead: 'reed',
        tune: [
          [84, 0, 85, 84, 80, 79, 76, 0], [77, 80, 85, 0, 84, 80, 77, 0], [80, 0, 80, 84, 80, 77, 76, 0], [79, 80, 79, 77, 76, 73, 72, 0],
          [84, 80, 77, 80, 84, 0, 84, 0], [84, 82, 79, 76, 79, 0, 76, 0], [77, 80, 77, 76, 73, 0, 77, 0], [76, 77, 76, 73, 72, 0, 0, 0],
        ],
        bass: ['upright', 'r.r5r.5o'],
        comp: ['oud', '0.000.110.002.11', 0.35],
        pad: ['drone', 0.7],
        drums: { kick: FOUR, dum: 'x.......x.x.....', tek: '..x.x.xo..x.x.xo', zill: OFF, shaker: SIXTEENTHS },
        bed: 'water',
      },
      finale: {
        chords: ['C', 'Fm', 'C', 'Db'], lead: 'reed',
        tune: [[84, 0, 84, 85, 84, 0, 79, 0], [80, 0, 80, 82, 80, 0, 77, 0], [79, 0, 79, 80, 79, 0, 76, 0], [77, 76, 73, 76, 77, 0, 80, 0]],
        bass: ['upright', 'r.r5r.5o'],
        comp: ['oud', '0.000.110.002.11', 0.4],
        pad: ['drone', 0.7],
        drums: { kick: FOUR, clap: BACK, dum: 'x.......x.x.....', tek: '..x...xo..x...xo', zill: OFF, shaker: SIXTEENTHS },
      },
    },
  },

  // Halloween: a theremin, bones, a harpsichord, and a large organ. The scale is E minor with a high seventh step (D sharp).
  // The mood is spooky, but there is no sudden loud sound.
  halloween: {
    key: 0,
    fill: ['tock', 'rattle'],
    parts: {
      intro: {
        chords: ['Em', 'C', 'Am', 'B7'], lead: 'theremin', echo: 0.4,
        tune: [[76, 0, 0, 0, 83, 0, 79, 0], [84, 0, 0, 0, 79, 0, 0, 0], [81, 0, 0, 0, 76, 0, 72, 0], [75, 0, 0, 78, 75, 0, 0, 0]],
        bass: ['pizzicato', 'r...5...'],
        pad: ['choir', 0.5],
        drums: { kick: HALF, tock: 'x...o...x...o...', rattle: '......o.......oo' },
        bed: 'wind', call: 'bat',
      },
      // Steps on the tips of the toes.
      village: {
        chords: ['Em', 'Em', 'Am', 'Em', 'C', 'Am', 'B7', 'Em'], lead: 'bones', echo: 0.2,
        tune: [
          [76, 0, 71, 0, 76, 0, 79, 0], [83, 0, 79, 78, 76, 0, 0, 0], [81, 0, 76, 0, 72, 0, 76, 0], [79, 0, 78, 76, 71, 0, 0, 0],
          [84, 0, 79, 0, 76, 0, 79, 0], [81, 0, 0, 79, 76, 0, 72, 0], [75, 0, 78, 0, 83, 81, 78, 0], [76, 0, 75, 0, 76, 0, 0, 0],
        ],
        bass: ['pizzicato', 'r...5...'],
        comp: ['harpsichord', '..*...*...*...*.', 0.45],
        drums: { kick: HALF, brush: BACK, tock: 'o...o...o...o...', rattle: '..o...o...o..xo.' },
        bed: 'wind', call: 'bat',
      },
      // The brush plays the sound of the wheels.
      train: {
        chords: ['Em', 'C', 'Am', 'B7', 'Em', 'G', 'Adim', 'B7'], lead: 'harpsichord',
        tune: [
          [76, 79, 83, 79, 76, 79, 83, 79], [76, 79, 84, 79, 76, 79, 84, 79], [76, 81, 84, 81, 76, 81, 84, 81], [83, 0, 81, 78, 75, 0, 78, 0],
          [88, 0, 83, 79, 76, 79, 83, 0], [86, 0, 83, 79, 74, 79, 83, 0], [87, 0, 84, 81, 78, 81, 84, 0], [83, 81, 78, 81, 75, 0, 71, 0],
        ],
        bass: ['upright', 'r5r5r5r5'],
        comp: ['pizzicato', '..*...*...*...*.', 0.6],
        pad: ['choir', 0.5],
        drums: { kick: FOUR, snare: '..o...o...o...oo', brush: 'x.xox.xox.xox.xo', rattle: BACK },
        call: 'toot',
      },
      house: {
        chords: ['Em', 'C', 'Am', 'B7', 'Em', 'G', 'Adim', 'B7'], lead: 'pipeorgan', echo: 0.25,
        tune: [
          [88, 86, 88, 0, 83, 0, 79, 0], [84, 83, 84, 0, 79, 0, 76, 0], [81, 79, 81, 0, 76, 0, 72, 0], [78, 0, 81, 0, 83, 0, 87, 0],
          [88, 0, 83, 0, 79, 81, 83, 0], [86, 0, 83, 0, 79, 81, 83, 0], [81, 0, 84, 0, 87, 0, 84, 0], [83, 81, 78, 0, 75, 0, 78, 0],
        ],
        bass: ['softbass', 'r..rr.5.'],
        comp: ['harpsichord', '0.1.2.3.2.1.2.1.', 0.45],
        pad: ['choir', 0.9],
        drums: { kick: FOUR, clap: BACK, tock: 'x...o...x...o...', rattle: '..x...x...x..xxo', shaker: SIXTEENTHS },
        bed: 'ooh',
      },
      finale: {
        chords: ['Em', 'C', 'Am', 'G'], lead: 'bones',
        tune: [[88, 0, 83, 83, 88, 0, 83, 0], [84, 0, 79, 79, 84, 0, 88, 0], [81, 0, 84, 84, 88, 0, 84, 0], [83, 0, 79, 79, 86, 0, 83, 0]],
        bass: ['upright', 'r.5.r.5o'],
        comp: ['harpsichord', '0.1.2.3.2.1.2.1.', 0.55],
        pad: ['choir', 0.8],
        drums: { kick: FOUR, clap: BACK, rattle: '..x...x...x..xxo', shaker: SIXTEENTHS },
        call: 'bat',
      },
    },
  },

  // Birthday Party: a music box, an accordion, and a kazoo. The tune of the town is "Happy Birthday to You", which is in the public domain.
  // The original has three beats in a bar, so here some notes are longer. The introduction has its first half, and the dance has its end.
  birthday: {
    key: 5,
    fill: ['snare', 'clap'],
    parts: {
      intro: {
        chords: ['C', 'G', 'G', 'C'], lead: 'musicbox', echo: 0.2,
        tune: [[67, 67, 69, 0, 67, 0, 72, 0], [71, 0, 0, 0, 0, 0, 0, 0], [67, 67, 69, 0, 67, 0, 74, 0], [72, 0, 0, 0, 0, 0, 0, 0]],
        bass: ['upright', 'r...5...'],
        comp: ['ukulele', '*...*.*.*...*.*.', 0.7],
        pad: ['strings', 0.9],
        drums: { kick: HALF, brush: BACK, shaker: OFF },
        call: 'blower',
      },
      town: {
        chords: ['C', 'G', 'G', 'C', 'C', 'F', 'F', 'C'], lead: 'accordion',
        tune: [
          [67, 67, 69, 0, 67, 0, 72, 0], [71, 0, 0, 0, 74, 0, 71, 0], [67, 67, 69, 0, 67, 0, 74, 0], [72, 0, 0, 0, 76, 0, 72, 0],
          [67, 67, 79, 0, 76, 0, 72, 0], [72, 0, 69, 0, 72, 0, 0, 0], [77, 77, 76, 0, 72, 0, 74, 0], [72, 0, 0, 0, 79, 0, 0, 0],
        ],
        bass: ['upright', 'r...5...'],
        comp: ['ukulele', '..*...*...*...*.', 0.6],
        drums: { kick: HALF, clap: BACK, shaker: EIGHTHS },
        call: 'blower',
      },
      // The sound is soft and sweet inside the cake.
      cake: {
        chords: ['Am', 'F', 'C', 'G', 'F', 'G', 'Em', 'Am'], lead: 'musicbox', echo: 0.45,
        tune: [
          [81, 0, 76, 0, 72, 0, 76, 0], [77, 0, 0, 81, 0, 0, 77, 0], [79, 0, 76, 0, 72, 0, 76, 0], [74, 0, 0, 79, 0, 0, 0, 0],
          [81, 0, 77, 0, 84, 0, 81, 0], [83, 0, 0, 79, 0, 0, 74, 0], [79, 0, 76, 0, 83, 0, 79, 0], [81, 0, 0, 76, 0, 0, 0, 0],
        ],
        bass: ['pizzicato', 'r..r..5.'],
        comp: ['pizzicato', '0...2...1...2...', 0.6],
        pad: ['glass', 1.2],
        drums: { kick: HALF, brush: BACK, shaker: OFF },
      },
      meadow: {
        chords: ['C', 'Am', 'F', 'G', 'Em', 'Am', 'Dm', 'G'], lead: 'kazoo',
        tune: [
          [84, 0, 79, 79, 76, 0, 79, 0], [81, 0, 76, 76, 72, 0, 76, 0], [77, 77, 81, 0, 84, 0, 81, 0], [83, 0, 79, 0, 74, 0, 79, 0],
          [83, 0, 79, 79, 76, 0, 79, 0], [84, 0, 81, 81, 76, 0, 81, 0], [86, 86, 84, 0, 81, 0, 77, 0], [79, 0, 83, 0, 86, 0, 83, 0],
        ],
        bass: ['funkbass', 'r.orr.5o'],
        comp: ['ukulele', '*.*.*.**.*.*.*.*', 0.45],
        pad: ['strings', 0.8],
        drums: { kick: FOUR, clap: BACK, snare: BACK, openHat: OFF, shaker: SIXTEENTHS },
      },
      finale: {
        chords: ['C', 'F', 'F', 'C'], lead: 'kazoo',
        tune: [[79, 79, 91, 0, 88, 0, 84, 0], [84, 0, 81, 0, 84, 0, 0, 0], [89, 89, 88, 0, 84, 0, 86, 0], [84, 0, 79, 79, 84, 0, 0, 0]],
        bass: ['funkbass', 'r.5.r.5o'],
        comp: ['ukulele', '*.*.*.**.*.*.*.*', 0.55],
        pad: ['strings', 0.8],
        drums: { kick: FOUR, clap: BACK, openHat: OFF, shaker: SIXTEENTHS },
        call: 'blower',
      },
    },
  },
};
