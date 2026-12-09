/* NutterJuck merch preview.
   One source of truth for the 3-Ways range. Prices and stock are TBC from Scott:
   set price (e.g. 59) and stock per colour per size (e.g. {M:6,L:8,XL:4}) and
   the pages update. A size at 0 shows as sold out and can't be picked. */
var NJ_MERCH = {
  "3-ways-tee": {
    name: "3-Ways Tee",
    price: null,
    sizes: ["M", "L", "XL"],
    colours: [
      { slug: "black", label: "Black", chip: "#000", img: "tee-black", stock: { M: 10, L: 10, XL: 10 } },
      { slug: "white", label: "White", chip: "#fff", img: "tee-white", stock: { M: 10, L: 10, XL: 10 } }
    ]
  },
  "3-ways-tee-womens": {
    name: "3-Ways Tee, Women's",
    price: null,
    sizes: ["M", "L", "XL"],          // TBC: confirm the women's sizes with Scott
    colours: [
      { slug: "black", label: "Black", chip: "#000", img: "tee-womens-black", stock: { M: 10, L: 10, XL: 10 } }
    ]
  },
  "3-ways-hoodie": {
    name: "3-Ways Hoodie",
    price: null,
    sizes: ["M", "L", "XL"],
    colours: [
      { slug: "black", label: "Black", chip: "#000", img: "hoodie-black", stock: { M: 10, L: 10, XL: 10 } },
      { slug: "bone",  label: "Bone",  chip: "#e7e0d3", img: "hoodie-bone", stock: { M: 10, L: 10, XL: 10 } }
    ]
  }
};

(function () {
  function money(p) { return p == null ? null : "$" + Number(p).toFixed(2); }
  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  // Grid prices (merch.html)
  document.querySelectorAll("[data-merch-price]").forEach(function (el) {
    var p = NJ_MERCH[el.getAttribute("data-merch-price")];
    el.innerHTML = p && p.price != null ? money(p.price) : 'Price <span class="tbc">TBC</span>';
  });

  // Product page
  var root = document.querySelector("[data-merch]");
  if (!root) return;
  var p = NJ_MERCH[root.getAttribute("data-merch")];
  var want = (new URLSearchParams(location.search).get("colour") || "").toLowerCase();
  var colour = p.colours.filter(function (c) { return c.slug === want; })[0] || p.colours[0], size = null, view = "back";

  var mainImg = document.getElementById("mainImage");
  var shown = document.getElementById("shownLine");
  var colourBox = document.getElementById("colours");
  var colourName = document.getElementById("colourName");
  var sizeBox = document.getElementById("sizes");
  var sizeName = document.getElementById("sizeName");
  var stockLine = document.getElementById("stockLine");
  var buy = document.getElementById("buyButton");
  var priceEl = document.getElementById("price");
  var viewBtns = document.querySelectorAll(".views button");

  priceEl.innerHTML = p.price != null ? money(p.price) : 'Price <span class="tbc">TBC</span>';

  function src(c, v) { return "merch/" + c.img + "-" + v + ".jpg"; }

  function renderImages() {
    mainImg.src = src(colour, view);
    mainImg.alt = p.name + " in " + colour.label + ", " + view;
    shown.textContent = colour.label + " · " + (view === "back" ? "Back" : "Front");
    viewBtns.forEach(function (b) {
      var v = b.getAttribute("data-view");
      b.querySelector("img").src = src(colour, v);
      b.setAttribute("aria-pressed", v === view ? "true" : "false");
    });
    // warm the other colours so switching is instant
    p.colours.forEach(function (c) { ["front", "back"].forEach(function (v) { new Image().src = src(c, v); }); });
  }

  function renderColours() {
    colourBox.innerHTML = "";
    p.colours.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "swatch";
      b.setAttribute("aria-pressed", c === colour ? "true" : "false");
      b.innerHTML = '<span class="chip" style="background:' + c.chip + '"></span>' + c.label;
      b.addEventListener("click", function () {
        colour = c;
        if (size && !(colour.stock[size] > 0)) size = null;
        renderAll();
      });
      colourBox.appendChild(b);
    });
    colourName.textContent = colour.label;
  }

  function renderSizes() {
    sizeBox.innerHTML = "";
    p.sizes.forEach(function (s) {
      var left = colour.stock[s] || 0;
      var b = document.createElement("button");
      b.type = "button"; b.className = "swatch size"; b.textContent = s;
      b.setAttribute("aria-pressed", s === size ? "true" : "false");
      if (left <= 0) { b.disabled = true; b.setAttribute("aria-label", s + ", sold out"); }
      b.addEventListener("click", function () { size = s; renderAll(); });
      sizeBox.appendChild(b);
    });
    sizeName.textContent = size || "Select";
  }

  function renderBuy() {
    var any = p.sizes.some(function (s) { return (colour.stock[s] || 0) > 0; });
    if (!any) {
      stockLine.textContent = "Sold out in " + colour.label;
      buy.textContent = "Sold out"; buy.classList.add("waiting"); return;
    }
    if (!size) {
      stockLine.textContent = "";
      buy.textContent = "Select a size"; buy.classList.add("waiting"); return;
    }
    var left = colour.stock[size];
    stockLine.textContent = left <= 3 ? "Only " + left + " left in " + colour.label + " " + size : "In stock";
    buy.classList.remove("waiting");
    buy.textContent = "Add to cart" + (p.price != null ? " · " + money(p.price) : "");
  }

  function renderAll() { renderColours(); renderSizes(); renderImages(); renderBuy(); }

  viewBtns.forEach(function (b) {
    b.addEventListener("click", function () { view = b.getAttribute("data-view"); renderImages(); });
  });

  buy.addEventListener("click", function () {
    if (!size) {
      sizeBox.classList.remove("nudge"); void sizeBox.offsetWidth; sizeBox.classList.add("nudge");
      toast("Pick a size first");
      return;
    }
    toast("Preview only · " + p.name + ", " + colour.label + ", " + size + " · Checkout goes live at launch");
  });

  var guide = document.getElementById("guideLink");
  if (guide) guide.addEventListener("click", function () {
    var d = document.getElementById("fit"); d.open = true; d.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  renderAll();
})();
