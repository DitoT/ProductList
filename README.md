# Product list with cart

This is my solution to the Product list with cart challenge on Frontend Mentor.

You can add desserts to a cart, change the quantities, remove items, and confirm the order. After confirming, a window shows the order summary, and "Start New Order" clears everything. It works with a keyboard and on phone, tablet and desktop screens.

Live site:
Repository: https://github.com/DitoT/ProductList

## Running it

The products are loaded from data.json, so opening index.html directly won't work. Start a local server in the project folder instead:

python3 -m http.server 8000

and go to http://localhost:8000.

## What I used

HTML, CSS and plain JavaScript. The layout uses Grid and is built mobile first. The order summary is a native dialog element, and the product images use picture so each screen size gets its own file.

## How the cart works

The cart is a Map with the product name as the key and the quantity as the value. Whenever it changes, one function redraws the cart and updates the buttons on the product cards.

## Author

Dimitri Tutberidze
GitHub: https://github.com/DitoT