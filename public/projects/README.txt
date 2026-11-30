Put your project screenshots in this folder.

Each project draws a LAPTOP with a PHONE on its corner, and they take
two different pictures. Reference both from src/data/content.js:

    {
      title: 'Crypto Screener',
      description: '...',
      image:  './projects/crypto.png',         <- the laptop
      mobile: './projects/crypto-mobile.png',  <- the phone
      link:   'https://your-demo.app',
    }

  image   REQUIRED. Desktop screenshot, 16:10.
          Recommended 1600x1000. PNG/JPG/WEBP, under ~400 KB.
          Shot at a normal desktop browser width (1440px or so).

  mobile  OPTIONAL. Screenshot from a real phone viewport, 9:19.
          Recommended 900x1900. Use your browser devtools device
          toolbar at iPhone 14 Pro (393 x 852) and capture full size.

          Leave it out and the phone falls back to cropping the LEFT
          EDGE of the desktop shot. That works, but it is visibly not
          a mobile layout -- treat it as a placeholder, not a finish.

  link    OPTIONAL. Set to null and the arrow button hides itself.

Rows alternate left/right on their own, and the 01/02/03 numbering
follows list order, so adding a project is just adding an entry.
