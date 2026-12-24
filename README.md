# Stone clock

The great sundial of Jaipur, telling the time right now, next to an Indian phone. They disagree by about half an hour. Both are right.

**[Ask the stone](https://tringytrongy.github.io/stone-clock/)** · works on a phone, no install · asks for no location

![The shadow of a tall stone ramp sweeps along a curved marble scale while two clocks run half an hour apart](media/stone-clock.gif)

- **Now** shows the shadow as it falls in Jaipur at this moment, if the sun is up there.
- **Time** and **Day** take you to any minute of the year.
- **Go closer** and watch the shadow cross the marks.
- **Read it yourself.** Put a string on the middle of the shadow's soft edge and see how many seconds you are off.

## Why there is a gap

1. India keeps the time of 82.5° east. Jaipur is at 75.82° east, so the sun gets there 26 minutes 42 seconds later. This never changes.
2. The sun is not an even clock. Through the year a sundial runs up to 16 minutes fast or 14 slow.

## Checks

`npm test` compares the sun's position with known values.

| Check | Result |
|---|---|
| Early November and mid February, the two extremes | within 0.1 minute of +16.43 and −14.24 |
| Solstices | within 0.01° of 23.436° |
| Worked example in Meeus, 13 October 1992 | within 0.01° |
| Sundial and even clock agree | four times a year |
| Speed of the shadow on a 15 m scale | 1.09 mm a second |
| Soft edge, full light to full shade | 125 to 145 seconds, all year |

## How it is drawn

One fragment shader and no models or image files in the view. The building is a distance function traced ray by ray. The soft edge on the marble is not a blur: it is the share of the sun's disc still showing past the ramp at each point.

## Limits

- The slope, the 44 m base and the 15 m scales follow published figures, which do not all agree. The arches, stairs, tower, walls and lawns I shaped by eye.
- I leave out the bending of light by the air, which matters most near sunrise and sunset.
- I assume the stone stands exactly true. The real one has sunk a little.
- By my sum the soft edge is about 14 cm wide. People report 1.5 to 3 cm, because the eye picks a narrower edge.
- The scales run from 6 to 18 by the sun. In summer the sun is up outside those hours and the page says so.
- It needs WebGL 2. Without it you get a still picture, and the clocks still run.

## Run it

```sh
node serve.js     # http://localhost:4182
npm test          # Node 20 or later, no dependencies
```

## Where I read about it

- [jantarmantar.org on the Samrat Yantra](https://www.jantarmantar.org/learn/observatories/instruments/samrat/index.html), for the two seconds and the string trick
- [Jantar Mantar, Jaipur](https://en.wikipedia.org/wiki/Jantar_Mantar,_Jaipur), for the speed, the soft edge and the place
- [Border Sundials](https://www.bordersundials.co.uk/?p=2293), for the base and the scales
- [Sky at Night](https://www.skyatnightmagazine.com/space-science/jantar-mantar-jaipur)

Type is Rhodium Libre and Yantramanav, under the OFL. Code is MIT. Built with Claude Code.
