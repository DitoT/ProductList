const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const $ = (id) => document.getElementById(id);
const modal = $("modal");
let products = [];
const cart = new Map(); // product name -> quantity
const cards = new Map(); // product name -> card elements

const lineTotal = (p) => p.price * cart.get(p.name);
const items = () => products.filter((p) => cart.has(p.name));
const announce = (text) => { $("status").textContent = text; };

function setQty(product, qty) {
  qty > 0 ? cart.set(product.name, qty) : cart.delete(product.name);
  update();
}

function buildCard(product) {
  const li = $("product").content.firstElementChild.cloneNode(true);
  const img = li.querySelector("picture img");
  img.src = product.image.mobile;
  img.alt = product.name;
  li.querySelector(".s-tablet").srcset = product.image.tablet;
  li.querySelector(".s-desktop").srcset = product.image.desktop;
  li.querySelector(".category").textContent = product.category;
  li.querySelector(".name").textContent = product.name;
  li.querySelector(".price").textContent = money.format(product.price);

  const add = li.querySelector(".add");
  const dec = li.querySelector(".dec");
  const inc = li.querySelector(".inc");
  dec.setAttribute("aria-label", `Decrease quantity of ${product.name}`);
  inc.setAttribute("aria-label", `Increase quantity of ${product.name}`);

  add.addEventListener("click", () => { setQty(product, 1); inc.focus(); });
  inc.addEventListener("click", () => setQty(product, cart.get(product.name) + 1));
  dec.addEventListener("click", () => {
    const qty = cart.get(product.name) - 1;
    setQty(product, qty);
    if (qty === 0) add.focus();
  });
  cards.set(product.name, { li, add, qty: li.querySelector(".qty"), num: li.querySelector(".qty-num") });
  return li;
}

function update() {
  for (const p of products) {
    const card = cards.get(p.name);
    const qty = cart.get(p.name) || 0;
    card.li.classList.toggle("selected", qty > 0);
    card.add.hidden = qty > 0;
    card.qty.hidden = qty === 0;
    card.num.textContent = qty;
  }
  const chosen = items();
  const count = [...cart.values()].reduce((a, b) => a + b, 0);
  $("cart-count").textContent = count;
  $("cart-empty").hidden = count > 0;
  $("cart-full").hidden = count === 0;
  $("cart-total").textContent = money.format(chosen.reduce((sum, p) => sum + lineTotal(p), 0));

  $("cart-list").replaceChildren(...chosen.map((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<div><p class="item-name"></p><p class="item-meta"><span class="item-qty">${cart.get(p.name)}x</span><span>@ ${money.format(p.price)}</span><span class="item-sum">${money.format(lineTotal(p))}</span></p></div>
      <button type="button" class="remove"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></button>`;
    li.querySelector(".item-name").textContent = p.name;
    const remove = li.querySelector(".remove");
    remove.setAttribute("aria-label", `Remove ${p.name} from cart`);
    remove.addEventListener("click", () => {
      setQty(p, 0);
      announce(`${p.name} removed from cart`);
      (cart.size ? $("cart-list").querySelector(".remove") : cards.get(p.name).add).focus();
    });
    return li;
  }));
}

$("confirm").addEventListener("click", () => {
  $("modal-list").replaceChildren(...items().map((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<div class="item"><img alt="" src="${p.image.thumbnail}"><div><p class="item-name"></p><p class="item-meta"><span class="item-qty">${cart.get(p.name)}x</span><span>@ ${money.format(p.price)}</span></p></div></div><strong>${money.format(lineTotal(p))}</strong>`;
    li.querySelector(".item-name").textContent = p.name;
    return li;
  }));
  $("modal-total").textContent = $("cart-total").textContent;
  modal.showModal();
});

$("new-order").addEventListener("click", () => {
  cart.clear();
  update();
  modal.close();
  cards.get(products[0].name).add.focus();
});

fetch("./data.json")
  .then((res) => { if (!res.ok) throw new Error(res.status); return res.json(); })
  .then((data) => {
    products = data;
    $("products").replaceChildren(...products.map(buildCard));
    update();
  })
  .catch(() => {
    $("products").textContent = "Couldn’t load the products. Run the project from a local server and reload.";
  });
