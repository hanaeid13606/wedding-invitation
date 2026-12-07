# Wedding Invitation

A bespoke luxury stationery wedding invitation built with **Next.js (App Router)** and **React**.

## Features

- **Full-Screen Envelope Opening**: Embossed blush envelope with an Arabic gold wax seal. Tapping it makes light leak through the seams, then the four flaps fold back in 3D around a burst of golden light.
- **Palace Hero**: Sepia-toned palace backdrop with the couple's names in script, the Arabic motto, and the date.
- **Arched Invitation Card**: Moroccan-arch framed Arabic and English invitation.
- **Floating Music Control**: Plays `/public/music/wedding.mp3` if provided, or gently synthesizes a romantic harp/piano arpeggio via Web Audio API.
- **Calendar Export**: One-click Google Calendar link and Apple/Outlook `.ics` file download.
- **Live Countdown**: Real-time days, hours, minutes, and seconds countdown.
- **Scrolling Timeline**: Evening schedule whose flower marker glides down the line as guests scroll.
- **Venue**: Directions, one-click address copy, an on-demand map, and an illustrated palace skyline.
- **Dress Code Palette**: Colour swatches with guidance for ladies and gentlemen.
- **RSVP**: Name, number of guests, and attendance (saved in the browser).
- **Ambient Details**: Floating gold dust and sections that fade in as you scroll.

## Customize Your Details

Edit [`src/config/wedding.ts`](src/config/wedding.ts) to update:
- Couple names, wax-seal lettering (`sealLines`), and signature
- Wedding date, time (`heroDate`, `heroTime`), and ISO timestamps
- Venue name, address, and Google Maps links
- Evening schedule items
- Dress code text and colour swatches
- RSVP labels

To use your own song, place an MP3 file at `public/music/wedding.mp3`.

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
