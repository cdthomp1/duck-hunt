# Christmas Duck Hunt

A homepage with the duck hunt poem, plus a printable QR code sign.

## Run it

```bash
npm start
```

- Homepage: http://localhost:3000
- QR code sign: http://localhost:3000/qr.html

There is nothing to install. To change the poem, edit `docs/index.html`.

## Publish it

**Vercel:** import the repository. `vercel.json` tells it to serve `docs/`.
Print the QR sign from the production address, not a preview link, because
preview links can ask visitors to log in.

**GitHub Pages:** in the repository, go to Settings → Pages, choose
"Deploy from a branch", pick the branch and the `/docs` folder, and save.

**Any Node host:** the start command is `npm start`. It listens on `PORT`.

Then open `/qr.html` on the published site and print it. The code always
points to the homepage of the site it is opened on.

The QR code is generated in the browser by
[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).
Fonts are Caprasimo and Bitter (SIL Open Font License).
