# Townlark Lite

A free, open source local directory app for iPhone, Android and the web, made with Expo and TypeScript. Fill in one JSON file and you have a city guide.

**[Try the live demo](https://townlark-demo.onrender.com)**

![The home screen, a place, and the home screen in dark mode and Turkish](docs/screens.png)

- Browse by category, search without worrying about accents, see what is open now
- Sort by distance, save places, call, get directions, share
- Liquid Glass with an on and off switch: Apple's own on iOS 26, a close likeness on the web, and a plain tab bar on Android
- Light and dark themes, in English, Turkish and Spanish
- 24 sample places in an invented town, with drawings made for it

## Run it

You need Node 22.13 or newer.

```sh
git clone https://github.com/Deleny/townlark-lite.git
cd townlark-lite
npm install
npx expo start
```

Scan the code with Expo Go, or press `w` for the browser.

## Use your own places

Edit `src/demo/places.json`. Hours look like `{"mon": [["09:00", "17:00"]]}`, and a closing time earlier than the opening time runs past midnight. The town's name, color and time zone are at the top of the file. Then change the app's own name and id:

```sh
npm run rebrand -- --name "Riverton" --id com.yourcompany.riverton --color "#8B2E3F"
```

A change to a place needs an app update, because the places are inside the app.

## Checks

```sh
npm run typecheck
npm test
```

## The full version

[Townlark](https://soyad.gumroad.com/l/townlark), the paid version, adds a Flask server with an admin panel, so you can change places, photos and hours without an app update. It also adds a map, visitor reviews and suggestions that wait for your approval, featured spots with an end date, and CSV import.

## License

MIT, see [LICENSE](LICENSE). The heading font, Bricolage Grotesque, has the SIL Open Font License. The icons are Ionicons, under MIT.
