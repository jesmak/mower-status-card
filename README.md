# Mower status card

Home Assistant dashboard card for a robotic lawn mower, with its state, battery and the task under way, what is wrong
with it, and its buttons.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/mowing-light.png#gh-light-mode-only" width="400" alt="A mower mowing, its name and state at the top, a ring with the task 46% done, the time left, the battery and the time elapsed beside it, no problems, and a large pause button beside cancel and dock">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/mowing-dark.png#gh-dark-mode-only" width="400" alt="A mower mowing, its name and state at the top, a ring with the task 46% done, the time left, the battery and the time elapsed beside it, no problems, and a large pause button beside cancel and dock">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/problems-light.png#gh-light-mode-only" width="400" alt="A paused mower with its problems on one line, an error, weak positioning, worn blades and rain as pills and an update as an icon, with the error's popup open above them and a button in it to dismiss the error">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/problems-dark.png#gh-dark-mode-only" width="400" alt="A paused mower with its problems on one line, an error, weak positioning, worn blades and rain as pills and an update as an icon, with the error's popup open above them and a button in it to dismiss the error">
</p>

## What is it?

A custom card for a robotic lawn mower. It shows what the mower is doing and how far it has got, its battery, and when
it last mowed. Whatever is wrong with it shows as pills, an error, weak positioning, worn blades, rain or a firmware
update, each opening its text in a popup. One large button does what makes sense now. It pauses while mowing,
continues an unfinished task, or starts a new one. Cancel and dock sit beside it. Besides the full card there is a
compact one without the ring or the picture, and a single line.

The card needs only the mower's `lawn_mower` entity. It finds the rest on the mower's own device, the battery,
charging and rain by Home Assistant's own device classes and the firmware by its update entity for any mower, and for a
[Mammotion](https://github.com/mikey0000/Mammotion-HA) mower everything else too, such as the task's progress, the last
error, positioning and the blades. A [Sunseeker](https://github.com/Sdahl1234/Sunseeker-lawn-mower) mower, Brucke and
Adano among them, gets its error, rain sensor and picture found, and its own states understood. With another
integration the rest can be chosen in the card's editor. The card
works alongside a map of the mower, such as [ha-map-card](https://github.com/nathan-gs/ha-map-card) with
[Mammotion's GeoJSON plugin](https://github.com/mikey0000/ha-mammotion-geojson-map-plugin), but doesn't draw one.

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for Mower status card
2. Open it and choose Install
3. Refresh your browser

### Manual

1. Take `dist/mower-status-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/mower-status-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor.

| Name                  | Type    | Description                                                                                                                       | Default                                   |
| --------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `type`                | string  | `custom:mower-status-card`                                                                                                        | required                                  |
| `entity`              | string  | The mower's `lawn_mower` entity                                                                                                   | required                                  |
| `layout`              | string  | `full` with the ring or the picture, `compact` without them, or `line`, a single row. See [Layouts](#layouts)                     | `full`                                    |
| `name`                | string  | Replaces the device's name. A name of a space hides it and puts the mower's state in its place                                    |                                           |
| `icon_mode`           | string  | `auto` is the mower entity's own icon. `custom` is `icon`, and no icon without one                                                | `custom` with an `icon`, otherwise `auto` |
| `icon`                | string  | An icon of your own, such as `mdi:grass`, with `icon_mode: custom`                                                                |                                           |
| `icon_color`          | boolean | Whether the icon is green while mowing and red in an error                                                                        | `true`                                    |
| `show_image`          | boolean | Show a picture of the mower when one is given or found, in the full layout. Without one the card shows a ring                     | `true`                                    |
| `image`               | string  | A picture of your own, such as `/local/mower.png`. Replaces the one found                                                         |                                           |
| `image_variant`       | string  | For a Mammotion mower, `white` for the white model's picture where there is one                                                   | `default`                                 |
| `show_cancel`         | boolean | Show the cancel button, or Home Assistant's stop for a mower that has none                                                        | `true`                                    |
| `blade_warning_hours` | number  | The blades' limit in hours, for a mower that reports none of its own                                                              |                                           |
| `entities`            | map     | The mower's other entities, only where they differ from what the card finds. See below                                            |                                           |
| `tap_action`          | action  | What a tap on the picture or a line's state does, as a [Home Assistant action](https://www.home-assistant.io/dashboards/actions/) | `action: more-info`                       |
| `hold_action`         | action  | What a hold on them does                                                                                                          | `action: none`                            |
| `double_tap_action`   | action  | What a double tap on them does                                                                                                    | `action: none`                            |

Each key of `entities` is one of the slots below, and its value an entity id, or `none` to leave the slot out. A slot
left out of `entities` uses what the card found.

| Slot          | Domain                  | What it is                           | Found for any mower by          |
| ------------- | ----------------------- | ------------------------------------ | ------------------------------- |
| `battery`     | sensor                  | Battery level                        | Device class `battery`          |
| `charging`    | binary_sensor           | Whether it is charging               | Device class `battery_charging` |
| `progress`    | sensor                  | The task's progress, in %            |                                 |
| `time_left`   | sensor                  | The task's time left                 |                                 |
| `elapsed`     | sensor                  | The task's time elapsed              |                                 |
| `error`       | sensor                  | The last error                       |                                 |
| `error_time`  | sensor                  | When the last error happened         |                                 |
| `rain`        | binary_sensor or sensor | Whether it rains, or "wet" for rain  | Device class `moisture`         |
| `positioning` | sensor or binary_sensor | RTK positioning, or "on" for weak    |                                 |
| `vision`      | sensor or binary_sensor | Visual positioning, or "on" for weak |                                 |
| `satellites`  | sensor                  | Satellites in view                   |                                 |
| `blade_time`  | sensor                  | The blades' running time             |                                 |
| `blade_limit` | sensor                  | The blades' limit, set on the mower  |                                 |
| `update`      | update                  | The firmware                         | The device's `update` entity    |
| `mileage`     | sensor                  | The distance mowed in total          |                                 |
| `continue`    | button                  | Continues the last task              |                                 |
| `cancel`      | button                  | Cancels the task                     |                                 |
| `picture`     | image                   | A picture of the mower               |                                 |

For a Mammotion mower every slot but charging and the picture is found by its entities' translation keys, which stay put
when you rename an entity, and for a Sunseeker mower the error, rain and picture slots. A Mammotion mower's charging is
found by its device class, and its picture comes from ha-mammotion-assets. Everything can be set in the card's visual
editor, which shows what was found for each slot.

## What it shows

- **The state** beside the mower's name, in the integration's own words where they say more than Home Assistant's
  standard states, otherwise in the card's or Home Assistant's, and whether the mower is charging. It is green while
  mowing and red in an error.
- **A ring** with the one number that matters now, which is the task's progress while a task is under way and the
  battery otherwise.
- **While mowing**, the time left, the battery and the time elapsed. **Between tasks**, when it last mowed ("Last mowed
  yesterday at 3:18 PM"), from Home Assistant's history. The distance mowed in total shows whenever it isn't mowing.
- **The large button** pauses while mowing, continues a task that isn't finished, and otherwise starts. A mower that
  can't pause gets a dock button in its place. A mower with a continue button of its own, as Mammotion's have, works
  in tasks ("Continue task", "Start a new task"). Any other just mows ("Continue mowing", "Start mowing") through Home
  Assistant's own `lawn_mower.start_mowing`.
- **Cancel**, with a confirmation, when the mower has a cancel button and a task is under way. A mower without one
  that can stop gets Home Assistant's **stop** in its place, also with a confirmation. **Dock** unless it is
  docked or charging. A button the mower can't use is left out, one it can't use now is greyed.

<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/paused-light.png#gh-light-mode-only" width="510" alt="A mower paused 63% through its task while it charges, the ring with the task's progress, the battery and the distance in total beside it, and a large continue button">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/paused-dark.png#gh-dark-mode-only" width="510" alt="A mower paused 63% through its task while it charges, the ring with the task's progress, the battery and the distance in total beside it, and a large continue button">

### Problems

Each problem is a pill in its colour, the most severe first, on one line under the ring. Those that don't fit on it in
words are icons after them, the last one with the number of problems it stands for. Pointing at a pill or an icon shows
its text in a popup, a click or a tap keeps it open, and a click anywhere else closes it. With no problems the line says
so.

- **Error:** the last error for as long as the mower is in its error state, and otherwise for 24 hours after it happened
  by the error time sensor. Many mowers keep reporting their last error after it is over, such as a low battery while
  they charge, so an error ends sooner once the mower starts mowing again, or when it is dismissed. Its popup has a
  Dismiss button for that once the mower is out of its error state. The dismissal is remembered in this browser only, and a
  newer error shows again. A source prefix such as "mcu:" is dropped, and an error in several lines keeps them. A
  sensor's own word for no error, such as `no_error`, is no error, and an error from a list of codes shows as Home
  Assistant translates it. A mower in its error state with no error text gets a general error, or the integration's own
  word for that state where it has one.
- **Weak positioning**, only while the mower is out on a task and not charging. It is Mammotion's RTK in another mode
  than Fix, or its visual positioning weak, with the satellites in view. A binary sensor in either slot is weak when on.
- **Blades:** once their running time reaches the limit set on the mower, or `blade_warning_hours` when the mower has
  none.
- **Entity not found**, when an entity set under `entities` isn't in Home Assistant. Its popup has the entity IDs.
- **Rain**, while the rain sensor is on, or says "wet".
- **Update**, while a firmware update is available.

### The picture

With a picture of the mower the full layout shows it in place of the ring, greyed while the mower is unavailable. The picture is
the first of these that loads, in this order. The card's own `image`, the integration's picture entity, such as
Sunseeker's, the mower entity's own picture, and for a Mammotion mower its model's picture from
[ha-mammotion-assets](https://github.com/mikey0000/ha-mammotion-assets) when that is installed. A picture that didn't
load is tried again when the address of one of these pictures changes, as an image entity's does with each new token,
and comes back once it loads. Without any, or with `show_image: false`, the card shows the ring.

A model picture sits in a framed box with a soft background in the theme's colours. So does a picture of your own that
is transparent at its corners, such as a cut-out photo of your mower. A picture with a background of its own, such as a
photo with the lawn in it, is shown as it is, with rounded corners.

<p>
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/picture-light.png#gh-light-mode-only" width="510" alt="A mowing mower with its photo in place of the ring, the battery and the time left beside it, a bar with the task 46% done and the time elapsed, and a large pause button beside cancel and dock">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/picture-dark.png#gh-dark-mode-only" width="510" alt="A mowing mower with its photo in place of the ring, the battery and the time left beside it, a bar with the task 46% done and the time elapsed, and a large pause button beside cancel and dock">
</p>

Clicking the picture opens the mower's entity, or does what `tap_action` says.

## Layouts

- **`full`**, the default, is the name and the state, the ring or the picture with the lines beside it, the problems,
  and the buttons.
- **`compact`** leaves out the ring and the picture. Under the name and the state is one line with the task's progress,
  the time left and the battery, or between tasks the battery and when it last mowed, with the problems as icons at its
  end. Under it is the task's progress bar, whose room stays when there is no task, and then the buttons.
- **`line`** is a single row with the state and the task's progress, the battery, up to three problems as icons, and
  the buttons as icons. Where it gets crowded, the battery goes first, then all problem icons but one, the dock button
  and the cancel button, and only then is the state cut short.

<p>
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/compact-light.png#gh-light-mode-only" width="510" alt="The compact layout, the name and the state at the top, a line with the task 46% done, the time left and the battery and a rain icon at its end, the progress bar, and the buttons">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/compact-dark.png#gh-dark-mode-only" width="510" alt="The compact layout, the name and the state at the top, a line with the task 46% done, the time left and the battery and a rain icon at its end, the progress bar, and the buttons">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/line-light.png#gh-light-mode-only" width="510" alt="The line layout, the state Mowing and 46% beside the disc, the battery, rain and update icons, and pause, cancel and dock as icon buttons">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="510" alt="The line layout, the state Mowing and 46% beside the disc, the battery, rain and update icons, and pause, cancel and dock as icon buttons">
</p>

Clicking the state on a line opens the mower's entity, or does what `tap_action` says.

## Sizes

The card is as tall as its layout and nothing else, so it doesn't jump when the mower's state changes or a problem
comes. In a sections view `full` is 4 rows, `compact` 3 and `line` 1, which the layout tab can't change. Every text is
one line, cut short with an ellipsis when it is longer. The card takes a whole section by default, which is also its
greatest width, and can be made as narrow as three quarters of one. Under 400 px the ring and the picture get smaller,
and on a very narrow card the large button leaves out its icon.

<p>
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/narrow-light.png#gh-light-mode-only" width="330" alt="A card 320 pixels wide, the ring smaller beside the texts, and the large button beside cancel and dock">
<img src="https://raw.githubusercontent.com/jesmak/mower-status-card/main/docs/images/narrow-dark.png#gh-dark-mode-only" width="330" alt="A card 320 pixels wide, the ring smaller beside the texts, and the large button beside cancel and dock">
</p>

## Examples

### A Mammotion mower

Nothing else is needed. The card finds the rest, and shows the model's picture when ha-mammotion-assets is installed.

```yaml
type: custom:mower-status-card
entity: lawn_mower.rosie
```

### Another mower, with its sensors chosen

```yaml
type: custom:mower-status-card
entity: lawn_mower.back_yard
image: /local/back-yard-mower.png
blade_warning_hours: 200
entities:
  error: sensor.back_yard_error
  blade_time: sensor.back_yard_cutting_blade_usage_time
  mileage: sensor.back_yard_total_drive_distance
  rain: binary_sensor.weather_station_rain
```

### Without the picture or the cancel button

```yaml
type: custom:mower-status-card
entity: lawn_mower.rosie
show_image: false
show_cancel: false
```

## Upgrading from 1.x

A card with `height_mode`, `height`, `max_height`, `row_step` or `scroll_indicator` shows an error that names them
until they are removed. They have nothing in their place, as the card's height now follows its layout alone. A card
that needs to be lower than the full layout's 4 rows can use `layout: compact` or `layout: line`.

Everything else carries over. The problems are now pills whose text opens in a popup, rather than chips with a box of
text under them, and a new problem no longer opens its text by itself. The mower's name is at the top of the `full` and
`compact` layouts, beside its state, with the mower's icon before it. Set `icon_mode: custom` without an `icon` for no
icon.

Clicking the mower's name no longer opens its entity. The picture still does, and so does the state in the `line`
layout. A card that shows the ring, and the `compact` layout, have nothing that opens it.

## Data

Everything comes from the mower's entities in Home Assistant, and when it last mowed from Home Assistant's history of
the mower, the last 10 days of it. A dismissed error is kept in the browser's own storage. The card fetches
nothing else, apart from checking whether ha-mammotion-assets has the model's picture.

The card has been tested with [Mammotion](https://github.com/mikey0000/Mammotion-HA) and
[Sunseeker](https://github.com/Sdahl1234/Sunseeker-lawn-mower) mowers. The Sunseeker preset follows the states in the
integration's source, and has so far been tried with a mower at rest only. Anything that has a `lawn_mower` entity works
with what Home Assistant's standards give, which is its state, buttons, battery, charging, rain, firmware and when it
last mowed. An integration's own preset lives in `src/slots.ts`, with the translation keys of its slots and, for an
integration that has states of its own, what each of them means. A pull request adding yours is welcome, from someone
who can test it with their own mower.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language. A text left out falls back to English, apart from those under `state`,
which fall back to Home Assistant's word. The mower's states come in the integration's own words where they say more
than Home Assistant's standard states, such as Sunseeker's, otherwise in the card's or Home Assistant's, and the errors
in the integration's. The texts under `state` give the card words of its own for idle, returning and error, as Home
Assistant hasn't translated those into every language. Leave out any for which Home Assistant's word will do.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/mower-status-card.js`, which is
the file the Marketplace installs and is committed to the repository.

| Path                       | What it contains                                                              |
| -------------------------- | ----------------------------------------------------------------------------- |
| `src/mower-status-card.ts` | The card itself                                                               |
| `src/editor.ts`            | The visual editor                                                             |
| `src/slots.ts`             | Finding the mower's other entities, and the integrations' presets             |
| `src/mower.ts`             | What the states mean, such as the large button, the problems and the pictures |
| `src/actions.ts`           | Telling a tap, a hold and a double tap apart                                  |
| `src/fit.ts`               | How many problems fit in words, and how many icons stand for the rest         |
| `src/look.ts`              | The parts the cards share, such as the header and the line                    |
| `src/localize/languages/`  | The card's texts, one JSON file per language                                  |
| `docs/screenshots.json`    | The made-up data the README's screenshots are taken from                      |
| `tests/`                   | Tests, run with vitest                                                        |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## Thanks

To Syced for the photo of a mower in the screenshots, from Wikimedia Commons.

## License

MIT, see [LICENSE](LICENSE). The photo of a mower in the screenshots is CC0, see
[LICENSE-example-mower](LICENSE-example-mower).

[releases-shield]: https://img.shields.io/github/release/jesmak/mower-status-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/mower-status-card?style=for-the-badge
[releases]: https://github.com/jesmak/mower-status-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/mower-status-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=mower-status-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/mower-status-card.svg?style=for-the-badge
