// ---------------------------------------------------------------------
// 1. Default event data
// ---------------------------------------------------------------------

const DEFAULT_EVENTS = [
  {
    id: 1,
    name: "KING 26 | The Finale | Power 105s DJ Self's ALL BLACK Birthday Bash",
    time: "Dec 12, 2025, 6–11 PM",
    type: "upcoming",
    description:
      "Get ready to experience the ultimate royal celebration at KING 26 - it's going to be a night fit for a king!",
    image: "images/Event1.jpeg",
    location: "Amadeus NightClub <br>7951 Albion Avenue Queens, NY 11373",
    marked: false,
    fixed: true,
    price: 45   // $45 per ticket
  },
  {
    id: 2,
    name: "FREE Brooklyn NYC Standup Comedy Show - Post Moves Comedy - Every Sunday!",
    time: "Dec 4, 2025, 1–7 PM",
    type: "now",
    description:
      "Laugh your way through the night with Post Moves, featuring stand-up performances from some of the country's best.",
    image: "images/Event2.jpg",
    location: "Bar Bayeux <br>1066 Nostrand Avenue Brooklyn, NY 11225",
    marked: false,
    fixed: true,
    price: 0    // free event
  },
  {
    id: 3,
    name: "Holiday flea-Market Pop Up",
    time: "Dec 4, 2025, 8–11 PM",
    type: "now",
    description: "Holiday flea market pop-up presented by Elegance.",
    image: "images/Event3.jpg",
    location: "99 Varet Street Brooklyn, NY 11206",
    marked: false,
    fixed: true,
    price: 10   // $10 per ticket
  },
  {
    id: 4,
    name: "K-POP REVOLUTION [EARLY EDITION]",
    time: "Nov 10, 2024, 2–8 PM",
    type: "past",
    description:
      "A full-night K-pop party featuring hits from Blackpink, BTS, Exo, Twice, New Jeans, Seventeen, and many more.",
    image: "images/Event4.jpeg",
    location: "DROM <br>85 Avenue A New York, NY 10009",
    marked: false,
    fixed: true,
    price: 30   // $30 per ticket
  },
  {
    id: 5,
    name: "The #1 Reggaeton Club in Midtown - DISTRICT PERREO - Latin Dance Party",
    time: "Jan 8, 2026, 7–10 PM",
    type: "upcoming",
    description:
      "PERREO plus Latin current pop hits and throwbacks: salsa, merengue, dembow, rock en español and more.",
    image: "images/Event5.jpeg",
    location: "NEXO <br> 29 W 36TH ST New York, NY 10018",
    marked: false,
    fixed: true,
    price: 25   // $25 per ticket
  },
  {
    id: 6,
    name: "Entrepreneurs & Small Business Owners: NYC Business Networking Events",
    time: "Feb 15, 2026, 12–9 PM",
    type: "upcoming",
    description:
      "Networking for entrepreneurs, small business owners and start-ups looking to connect with like-minded people.",
    image: "images/Event6.jpeg",
    location: "Pod Times Square <br> 400 West 42nd Street New York, NY 10036",
    marked: false,
    fixed: true,
    price: 20   // $20 per ticket
  }
];


// Global state (shared across pages)
let events = [];
let cart = [];

// ---------------------------------------------------------------------
// 2. Small helpers for JSON + localStorage
// ---------------------------------------------------------------------

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.log("Could not write JSON for key:", key);
  }
}

function readJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.log("Could not read JSON for key:", key);
    return null;
  }
}

function loadEvents() {
  let data = readJSON("eventsData");

  if (!data || !data.length) {
    data = [];
    for (let i = 0; i < DEFAULT_EVENTS.length; i++) {
      data.push(DEFAULT_EVENTS[i]);
    }
  }

  for (let j = 0; j < data.length; j++) {
    const ev = data[j];

    for (let k = 0; k < DEFAULT_EVENTS.length; k++) {
      if (DEFAULT_EVENTS[k].id === ev.id) {
        ev.price = DEFAULT_EVENTS[k].price;
        break;
      }
    }

    if (typeof ev.marked !== "boolean") {
      ev.marked = false;
    }

    // For user-created events that don't have a price yet, default to 0 (free)
    if (typeof ev.price !== "number") {
      ev.price = 0;
    }
  }

  writeJSON("eventsData", data);
  return data;
}


function saveEvents(list) {
  writeJSON("eventsData", list);
}

function loadCart() {
  let data = readJSON("cartData");
  if (!data || !data.length) {
    data = [];
  }
  return data;
}

function saveCart(list) {
  writeJSON("cartData", list);
}

function calculateCartTotals(items) {
  let totalTickets = 0;
  let totalPrice = 0;

  for (let i = 0; i < items.length; i++) {
    const qty = Number(items[i].quantity) || 0;
    const price = Number(items[i].price) || 0;
    totalTickets += qty;
    totalPrice += qty * price;
  }

  return {
    totalTickets: totalTickets,
    totalPrice: totalPrice
  };
}


// Helper: try multiple IDs to find one element
function findByIds(ids) {
  for (let i = 0; i < ids.length; i++) {
    const el = document.getElementById(ids[i]);
    if (el) {
      return el;
    }
  }
  return null;
}

// ---------------------------------------------------------------------
// 3. Document ready
// ---------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", function () {
  events = loadEvents();
  cart = loadCart();

  initMenu();
  initContactForm();
  initEventsPage();
  initEventDetailPage();
  initCartStandalonePage();
});

// ---------------------------------------------------------------------
// 4. Navigation menu (every page)
// ---------------------------------------------------------------------

function initMenu() {
  const toggle = document.getElementById("menuToggle");
  const panel = document.getElementById("menuPanel");

  if (!toggle || !panel) {
    return;
  }

  toggle.addEventListener("click", function () {
    panel.classList.toggle("menu_open");
  });

  panel.addEventListener("click", function (event) {
    const target = event.target;
    if (target.tagName === "A") {
      panel.classList.remove("menu_open");
    }
  });
}

// ---------------------------------------------------------------------
// 5. Contact page: simple form validation
// ---------------------------------------------------------------------

function initContactForm() {
  let form = document.querySelector(".contact_section form");
  if (!form) {
    form = document.querySelector("form.contact_form");
  }
  if (!form) {
    return;
  }

  form.addEventListener("submit", function (event) {
    const nameField    = form.elements["name"];
    const emailField   = form.elements["email"];
    const messageField = form.elements["message"];

    if (!nameField || !emailField || !messageField) {
      // If something is wrong with the form structure, block submission
      event.preventDefault();
      alert("Please fill out the contact form completely.");
      return;
    }

    if (nameField.value.trim() === "") {
      event.preventDefault();
      alert("Please enter your name.");
      nameField.focus();
      return;
    }

    const emailValue = emailField.value.trim();
    if (emailValue === "" || emailValue.indexOf("@") === -1) {
      event.preventDefault();
      alert("Please enter a valid email address.");
      emailField.focus();
      return;
    }

    if (messageField.value.trim() === "") {
      event.preventDefault();
      alert("Please enter a message.");
      messageField.focus();
      return;
    }
  });
}


// ---------------------------------------------------------------------
// 6. Events page – list, filters, add-event modal, overlay cart
// ---------------------------------------------------------------------

function initEventsPage() {
  const eventsContainer = document.getElementById("events_container");
  const eventFilter = document.getElementById("event_filter");

  if (!eventsContainer || !eventFilter) {
    return; // not on events.html
  }

  setupCartUI();

  function updateStarButton(button, ev) {
    if (ev.marked) {
      button.textContent = "★";
      button.classList.add("star_active");
    } else {
      button.textContent = "☆";
      button.classList.remove("star_active");
    }
  }

  function displayEvents() {
    eventsContainer.innerHTML = "";
    const filterValue = eventFilter.value;

    for (let i = 0; i < events.length; i++) {
      const ev = events[i];

      if (filterValue === "marked" && !ev.marked) continue;
      if (
        filterValue !== "all" &&
        filterValue !== "marked" &&
        ev.type !== filterValue
      ) {
        continue;
      }

      // Skip incomplete/broken events so they don't generate empty cards
      if (!ev.name || !ev.description) {
        continue;
      }


      const card = document.createElement("div");
      card.className = "event_card";

      // Image
      const imgDiv = document.createElement("div");
      imgDiv.className = "event_image";
      if (ev.image) {
        imgDiv.style.backgroundImage = 'url("' + ev.image + '")';
      }
      card.appendChild(imgDiv);

      // Header row: title + star
      const headerRow = document.createElement("div");
      headerRow.className = "event_header_row";

      const titleLink = document.createElement("a");
      titleLink.className = "event_title";
      titleLink.href = "event_detail.html";
      titleLink.textContent = ev.name;

      titleLink.addEventListener("click", function (e) {
        e.preventDefault();
        try {
          localStorage.setItem("selectedEvent", JSON.stringify(ev));
        } catch (err) {
          console.log("Could not save selectedEvent");
        }
        window.location.href = "event_detail.html";
      });

      headerRow.appendChild(titleLink);

      const starBtn = document.createElement("button");
      starBtn.type = "button";
      starBtn.className = "star_btn";
      updateStarButton(starBtn, ev);

      starBtn.addEventListener("click", function () {
        ev.marked = !ev.marked;
        updateStarButton(starBtn, ev);
        saveEvents(events);
      });

      headerRow.appendChild(starBtn);
      card.appendChild(headerRow);

      // Time
      const timeP = document.createElement("p");
      timeP.className = "event_time";
      timeP.textContent = ev.time;
      card.appendChild(timeP);

      // Location
      const locP = document.createElement("p");
      locP.className = "event_location";
      locP.innerHTML = "📍 " + (ev.location || "No location");
      card.appendChild(locP);

      // Description
      const descP = document.createElement("p");
      descP.className = "event_description";
      descP.textContent = ev.description;
      card.appendChild(descP);

        // Price
        const priceP = document.createElement("p");
        priceP.className = "event_price";

        if (typeof ev.price === "number" && ev.price > 0) {
        priceP.textContent = "$" + ev.price.toFixed(2) + " per ticket";
        } else {
        priceP.textContent = "Free event";
        }

        card.appendChild(priceP);


      // Ticket quantity + Add to cart
      const ticketRow = document.createElement("div");
      ticketRow.className = "ticket_row";

      const qtyLabel = document.createElement("label");
      qtyLabel.className = "ticket_label";
      qtyLabel.textContent = "Tickets:";

      const qtyInput = document.createElement("input");
      qtyInput.type = "number";
      qtyInput.min = "1";
      qtyInput.max = "20";
      qtyInput.value = "1";
      qtyInput.className = "ticket_qty";

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "add_cart_btn";
      addBtn.textContent = "Add to cart";

      addBtn.addEventListener("click", function () {
        const qty = Number(qtyInput.value);

        if (!qty || qty <= 0) {
          alert("Please enter a ticket quantity of 1 or more.");
          qtyInput.focus();
          return;
        }
        if (qty > 20) {
          alert("For groups larger than 20, please contact us directly.");
          qtyInput.focus();
          return;
        }

        addToCart(ev, qty);
      });

      ticketRow.appendChild(qtyLabel);
      ticketRow.appendChild(qtyInput);
      ticketRow.appendChild(addBtn);
      card.appendChild(ticketRow);

      // Delete button for user-added events
      if (!ev.fixed) {
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete_btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function () {
          for (let k = 0; k < events.length; k++) {
            if (events[k].id === ev.id) {
              events.splice(k, 1);
              break;
            }
          }
          saveEvents(events);
          displayEvents();
        });

        card.appendChild(deleteBtn);
      }

      eventsContainer.appendChild(card);
    }
  }

  displayEvents();
  eventFilter.addEventListener("change", displayEvents);

  setupAddEventModal(displayEvents);
  renderCartSummary();
}

// Add-event modal
function setupAddEventModal(displayEvents) {
  const addEventBtn = document.getElementById("addEventBtn");
  const addEventPanel = document.getElementById("addEventPanel");
  const addEventForm = document.getElementById("addEventForm");
  const cancelAddEvent = document.getElementById("cancelAddEvent");

  if (!addEventBtn || !addEventPanel || !addEventForm || !cancelAddEvent) {
    return;
  }

  addEventBtn.addEventListener("click", function () {
    addEventPanel.classList.remove("hidden");
    addEventForm.reset();
  });

  cancelAddEvent.addEventListener("click", function () {
    addEventPanel.classList.add("hidden");
    addEventForm.reset();
  });

  addEventPanel.addEventListener("click", function (event) {
  if (event.target === addEventPanel) {
    addEventPanel.classList.add("hidden");
    addEventForm.reset();
  }
});

  addEventForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const nameInput = document.getElementById("event_name");
    const timeInput = document.getElementById("event_time");
    const typeSelect = document.getElementById("event_type");
    const locationInput = document.getElementById("event_location");
    const priceInput = document.getElementById("event_price");
    const imageInput = document.getElementById("event_image");
    const descInput = document.getElementById("new_event_description");


    if (!nameInput.value.trim()) {
      alert("Please enter an event name.");
      nameInput.focus();
      return;
    }

    let priceValue = 0;
    if (priceInput && priceInput.value.trim() !== "") {
      priceValue = Number(priceInput.value);
      if (isNaN(priceValue) || priceValue < 0) {
        alert("Please enter a valid non-negative price.");
        priceInput.focus();
        return;
      }
    }


    const newEvent = {
      id: new Date().getTime(),
      name: nameInput.value.trim(),
      time: timeInput.value.trim(),
      type: typeSelect.value,
      location: locationInput.value.trim(),
      description: descInput.value.trim(),
      image: imageInput.value.trim(),
      marked: false,
      fixed: false,
      price: priceValue
    };


    events.push(newEvent);
    saveEvents(events);

  try {
    fetch("add_event.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      name: newEvent.name,
      time: newEvent.time,
      type: newEvent.type,
      location: newEvent.location,
      description: newEvent.description,
      image: newEvent.image,
      price: String(newEvent.price)
    })
  })
    .then(function (response) {
      console.log("add_event.php status:", response.status);
      return response.text();
    })
    .then(function (text) {
      console.log("add_event.php response:", text);
    })
    .catch(function (err) {
      console.log("Could not sync new event to DB:", err);
    });
} catch (err) {
  console.log("Fetch to add_event.php failed:", err);
}


    addEventForm.reset();
    addEventPanel.classList.add("hidden");

    displayEvents();
  });
}

// ---------------------------------------------------------------------
// 7. Shopping cart – overlay on Events page
// ---------------------------------------------------------------------

function setupCartUI() {
  const eventsPage = document.querySelector(".events_page");
  if (!eventsPage) {
    return;
  }

  const toolbar = eventsPage.querySelector(".events_toolbar");
  if (!toolbar) {
    return;
  }

  let cartToggle = document.getElementById("cartToggle");
  let cartPanel = document.getElementById("cartPanel");

  if (!cartToggle) {
    cartToggle = document.createElement("button");
    cartToggle.id = "cartToggle";
    cartToggle.type = "button";
    cartToggle.className = "cart_toggle_btn";
    cartToggle.textContent = "Cart (0)";
    toolbar.appendChild(cartToggle);
  }

  if (!cartPanel) {
    cartPanel = document.createElement("div");
    cartPanel.id = "cartPanel";
    cartPanel.className = "cart_panel hidden";
    eventsPage.appendChild(cartPanel);
  }

  cartToggle.addEventListener("click", function () {
    cartPanel.classList.toggle("hidden");
  });
}

function addToCart(eventObj, quantity) {
  const qty = Number(quantity);
  if (!qty || qty <= 0) {
    alert("Please choose a ticket quantity of 1 or more.");
    return;
  }

  let pricePerTicket = 0;
  if (typeof eventObj.price === "number") {
    pricePerTicket = eventObj.price;
  }

  let existing = null;
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].eventId === eventObj.id) {
      existing = cart[i];
      break;
    }
  }

  if (existing) {
  existing.quantity += qty;
} else {
  let pricePerTicket = 0;
  if (typeof eventObj.price === "number") {
    pricePerTicket = eventObj.price;
  }

  cart.push({
    eventId: eventObj.id,
    name: eventObj.name,
    price: pricePerTicket,
    quantity: qty
  });
}


  saveCart(cart);
  renderCartSummary();

  alert(
    "Added " +
      qty +
      " ticket" +
      (qty > 1 ? "s" : "") +
      ' for "' +
      eventObj.name +
      '" to your cart.'
  );
}

function removeFromCart(eventId) {
  const newCart = [];
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].eventId !== eventId) {
      newCart.push(cart[i]);
    }
  }
  cart = newCart;
  saveCart(cart);
  renderCartSummary();
}

function clearCart() {
  cart = [];
  saveCart(cart);
  renderCartSummary();
}

function renderCartSummary() {
  const cartToggle = document.getElementById("cartToggle");
  const cartPanel = document.getElementById("cartPanel");

  if (!cartToggle || !cartPanel) {
    return; // not on events page
  }

  const totals = calculateCartTotals(cart);
  cartToggle.textContent =
    "Cart (" +
    totals.totalTickets +
    " tickets, $" +
    totals.totalPrice.toFixed(2) +
    ")";

  cartPanel.innerHTML = "";

  if (!cart.length) {
    const emptyP = document.createElement("p");
    emptyP.textContent =
      "Your cart is empty. Add events from the list above to start planning your night.";
    cartPanel.appendChild(emptyP);
    return;
  }

  const list = document.createElement("ul");
  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];

    const li = document.createElement("li");
    li.className = "cart_item";

    const line = document.createElement("span");
    const subtotal = (item.quantity * item.price).toFixed(2);

    line.innerHTML =
      "<strong>" +
      item.name +
      "</strong><br>" +
      item.quantity +
      " × $" +
      item.price.toFixed(2) +
      " = $" +
      subtotal;

    li.appendChild(line);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("data-event-id", item.eventId);

    removeBtn.addEventListener("click", function () {
      const idStr = this.getAttribute("data-event-id");
      const id = Number(idStr);
      removeFromCart(id);
    });

    li.appendChild(removeBtn);
    list.appendChild(li);
  }

  cartPanel.appendChild(list);

  const totalsDiv = document.createElement("div");
  totalsDiv.className = "cart_totals";
  totalsDiv.innerHTML =
    "<strong>Total:</strong> " +
    totals.totalTickets +
    " tickets, $" +
    totals.totalPrice.toFixed(2);
  cartPanel.appendChild(totalsDiv);

  const actions = document.createElement("div");
  actions.className = "cart_actions";

  const checkoutBtn = document.createElement("button");
  checkoutBtn.type = "button";
  checkoutBtn.textContent = "Checkout";
  checkoutBtn.addEventListener("click", function () {
    window.location.href = "cart.html";
  });

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.textContent = "Clear cart";
  clearBtn.addEventListener("click", function () {
    const sure = confirm("Remove all events from your cart?");
    if (sure) {
      clearCart();
    }
  });

  actions.appendChild(checkoutBtn);
  actions.appendChild(clearBtn);
  cartPanel.appendChild(actions);
}

// ---------------------------------------------------------------------
// 8. Event detail page – show selected event + Add to cart
// ---------------------------------------------------------------------
function initEventDetailPage() {
  // Only run on the dedicated event detail page
  const detailContainer = document.querySelector(".event_detail_page");
  if (!detailContainer) {
    return;
  }

  // Look for elements inside the detail container
  const imgDiv = detailContainer.querySelector(
    "#detailImage, #eventImage, #event_image"
  );
  const nameEl = detailContainer.querySelector(
    "#detailName, #eventName, #event_title"
  );
  const timeEl = detailContainer.querySelector(
    "#detailTime, #eventTime, #event_time"
  );
  const descEl = detailContainer.querySelector(
    "#detailDesc, #eventDesc, #event_description"
  );

  // Load selected event from localStorage
  const stored = localStorage.getItem("selectedEvent");
  if (!stored) {
    window.location.href = "events.html";
    return;
  }

  let ev;
  try {
    ev = JSON.parse(stored);
  } catch (e) {
    window.location.href = "events.html";
    return;
  }

  // Fill in basic info
  if (imgDiv && ev.image) {
    imgDiv.style.backgroundImage = 'url("' + ev.image + '")';
  }
  if (nameEl) {
    nameEl.textContent = ev.name || "Event";
  }
  if (timeEl) {
    timeEl.textContent = ev.time || "";
  }
  if (descEl) {
    descEl.textContent = ev.description || "";
  }

  // Show price on detail page (single block)
  if (typeof ev.price === "number" && descEl && descEl.parentNode) {
    const priceP = document.createElement("p");
    priceP.className = "event_detail_price";

    if (ev.price > 0) {
      priceP.textContent =
        "Tickets from $" + ev.price.toFixed(2) + " per person.";
    } else {
      priceP.textContent = "This event is free to attend.";
    }

    descEl.parentNode.insertBefore(priceP, descEl.nextSibling);
  }

  // Ticket controls
  const ticketRow = document.createElement("div");
  ticketRow.className = "ticket_row";

  const label = document.createElement("label");
  label.className = "ticket_label";
  label.textContent = "Tickets:";

  const qtyInput = document.createElement("input");
  qtyInput.type = "number";
  qtyInput.min = "1";
  qtyInput.max = "20";
  qtyInput.value = "1";
  qtyInput.className = "ticket_qty";

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "add_cart_btn";
  addBtn.textContent = "Add to cart";

  addBtn.addEventListener("click", function () {
    const qty = Number(qtyInput.value);

    if (!qty || qty <= 0) {
      alert("Please enter a ticket quantity of 1 or more.");
      qtyInput.focus();
      return;
    }
    if (qty > 20) {
      alert("For large groups (more than 20 tickets), please contact us.");
      qtyInput.focus();
      return;
    }

    addToCart(ev, qty);
  });

  ticketRow.appendChild(label);
  ticketRow.appendChild(qtyInput);
  ticketRow.appendChild(addBtn);

  detailContainer.appendChild(ticketRow);
}


// ---------------------------------------------------------------------
// 9. Standalone cart page (cart.html)
// ---------------------------------------------------------------------

function initCartStandalonePage() {
  const cartPage = document.querySelector(".cart_page");
  if (!cartPage) return;

  const itemsBox = document.getElementById("cartItems");
  const totalTicketsSpan = document.getElementById("cartTotalTickets");
  const totalPriceSpan = document.getElementById("cartTotalPrice");
  const cartForm = document.getElementById("cartForm");

  if (!itemsBox || !totalTicketsSpan || !totalPriceSpan || !cartForm) {
    return;
  }

  function renderCart() {
    itemsBox.innerHTML = "";

    if (!cart.length) {
      itemsBox.textContent =
        "Your cart is empty. Add some events from the Events page.";
      totalTicketsSpan.textContent = "0";
      totalPriceSpan.textContent = "0.00";
      return;
    }

    const totals = calculateCartTotals(cart);

    for (let i = 0; i < cart.length; i++) {
      const item = cart[i];

      const itemDiv = document.createElement("div");
      itemDiv.className = "cart_item_row";

      const titleP = document.createElement("p");
      titleP.className = "cart_item_title";
      titleP.textContent = item.name;
      itemDiv.appendChild(titleP);

      const metaP = document.createElement("p");
      metaP.className = "cart_item_meta";
      const subtotal = (item.quantity * item.price).toFixed(2);
      metaP.textContent =
        item.quantity +
        " × $" +
        item.price.toFixed(2) +
        " = $" +
        subtotal;
      itemDiv.appendChild(metaP);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.textContent = "Remove";
      removeBtn.className = "cart_remove_btn";
      removeBtn.addEventListener("click", function () {
        removeFromCart(item.eventId);
        renderCart();
      });
      itemDiv.appendChild(removeBtn);

      itemsBox.appendChild(itemDiv);
    }

    totalTicketsSpan.textContent = String(totals.totalTickets);
    totalPriceSpan.textContent = totals.totalPrice.toFixed(2);
  }

  cartForm.addEventListener("submit", function (event) {
    // If cart is empty, block submission
    if (!cart.length) {
      event.preventDefault();
      alert("Your cart is empty. Please add at least one event.");
      return;
    }

    const nameInput = document.getElementById("customerName");
    const emailInput = document.getElementById("customerEmail");
    const paymentRadios = document.getElementsByName("payment");
    const cardNumberInput = document.getElementById("cardNumber");
    const zipInput = document.getElementById("zip");

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();

    if (!name) {
      event.preventDefault();
      alert("Please enter your name.");
      nameInput.focus();
      return;
    }
    if (!email || email.indexOf("@") === -1) {
      event.preventDefault();
      alert("Please enter a valid email address.");
      emailInput.focus();
      return;
    }

    let payment = "";
    for (let i = 0; i < paymentRadios.length; i++) {
      if (paymentRadios[i].checked) {
        payment = paymentRadios[i].value;
        break;
      }
    }
    if (!payment) {
      event.preventDefault();
      alert("Please choose a payment option.");
      return;
    }

    // Card validation only if paying by card
    if (payment === "card") {
      const card = cardNumberInput.value.trim();
      const zip = zipInput.value.trim();
      if (card.length < 12) {
        event.preventDefault();
        alert("Please enter a valid card number (at least 12 digits).");
        cardNumberInput.focus();
        return;
      }
      if (!/^\d{5}$/.test(zip)) {
        event.preventDefault();
        alert("ZIP code must be exactly 5 digits.");
        zipInput.focus();
        return;
      }
    }

    const totals = calculateCartTotals(cart);

    const hiddenTickets = document.getElementById("totalTickets");
    const hiddenPrice = document.getElementById("totalPrice");
    const hiddenCartData = document.getElementById("cartData");

    if (hiddenTickets) {
      hiddenTickets.value = String(totals.totalTickets);
    }
    if (hiddenPrice) {
      hiddenPrice.value = totals.totalPrice.toFixed(2);
    }
    if (hiddenCartData) {
      hiddenCartData.value = JSON.stringify(cart);
    }

  });

  renderCart();
}
