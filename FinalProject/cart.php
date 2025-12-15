<!DOCTYPE HTML>
<html lang="en-us">
<head>
  <meta charset="utf-8">
  <title>Reservation Submission</title>
  <link rel="stylesheet" href="styles.css">
</head>

<body class="submission_page">

<header class="top_bar">
  <button class="menu_btn" id="menuToggle">
    <span></span><span></span><span></span>
  </button>

  <div class="page_title">Reservation Summary</div>

  <div class="login_area">
    <a href="login.html" class="login_btn">Log In</a>
    <a href="registration.html" class="signup_btn">Sign Up</a>
  </div>

  <nav class="nav_menu" id="menuPanel">
    <a href="home.html">Home</a>
    <a href="events.html">Events</a>
    <a href="contact.html">Contact</a>
    <a href="cart.html">Cart</a>
  </nav>
</header>

<div class="submission_content">

<?php
// Read fields posted from the form
$customerName  = trim($_POST["customerName"]  ?? "");
$customerEmail = trim($_POST["customerEmail"] ?? "");
$payment       = trim($_POST["payment"]       ?? "");
$cardNumber    = trim($_POST["cardNumber"]    ?? "");
$zip           = trim($_POST["zip"]           ?? "");
$totalTickets  = trim($_POST["totalTickets"]  ?? "");
$totalPrice    = trim($_POST["totalPrice"]    ?? "");

// Read cart JSON (full cart content from hidden input)
$cartDataJson = $_POST["cartData"] ?? "[]";
$cartItems = json_decode($cartDataJson, true);
if (!is_array($cartItems)) {
  $cartItems = [];
}

// Validation
$errors = [];

if ($customerName === "") {
  $errors[] = "Name is required.";
}
if ($customerEmail === "" || strpos($customerEmail, "@") === false) {
  $errors[] = "A valid email address is required.";
}
if ($payment !== "card" && $payment !== "door") {
  $errors[] = "Please choose a payment method.";
}

if ($payment === "card") {
  if ($cardNumber === "" || strlen($cardNumber) < 12) {
    $errors[] = "Card number looks incomplete.";
  }
  if ($zip === "" || strlen($zip) !== 5) {
    $errors[] = "ZIP code must be exactly 5 digits.";
  }
}

// Show errors if any
if (count($errors) > 0) {
  echo "<h1>Reservation Problem</h1>";
  echo "<ul class=\"error_list\">";
  foreach ($errors as $msg) {
    echo "<li>" . htmlspecialchars($msg) . "</li>";
  }
  echo "</ul>";
  echo '<p><a href="cart.html" class="result_link_btn">Go back to Cart</a></p>';

} else {


  try {
    // Adjust database file name if needed (for example: events.db or finalproject.db)
    $path = "/home/xl4366/databases";
    $db   = new SQLite3($path . "/ticket.db");

    // Create table if it does not exist
    $createSql = "CREATE TABLE IF NOT EXISTS reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name   TEXT NOT NULL,
        customer_email  TEXT NOT NULL,
        payment_method  TEXT NOT NULL,
        total_tickets   INTEGER NOT NULL,
        total_price     REAL NOT NULL,
        cart_json       TEXT NOT NULL,
        created_at      TEXT NOT NULL
    )";
    $db->exec($createSql);

    // Prepare insert statement
    $stmt = $db->prepare(
      "INSERT INTO reservations
       (customer_name, customer_email, payment_method, total_tickets, total_price, cart_json, created_at)
       VALUES (:name, :email, :payment, :tickets, :price, :cart_json, :created_at)"
    );

    $stmt->bindValue(":name",       $customerName,             SQLITE3_TEXT);
    $stmt->bindValue(":email",      $customerEmail,            SQLITE3_TEXT);
    $stmt->bindValue(":payment",    $payment,                  SQLITE3_TEXT);
    $stmt->bindValue(":tickets",    (int)$totalTickets,        SQLITE3_INTEGER);
    $stmt->bindValue(":price",      (float)$totalPrice,        SQLITE3_FLOAT);
    $stmt->bindValue(":cart_json",  $cartDataJson,             SQLITE3_TEXT);
    $stmt->bindValue(":created_at", date("Y-m-d H:i:s"),       SQLITE3_TEXT);

    $stmt->execute();

  } catch (Exception $e) {
    // Log the error for debugging, but do not break the user-facing page
    error_log("DB error in cart.php: " . $e->getMessage());
  }


  // Mask card number
  $cardDisplay = "Not applicable";
  if ($payment === "card" && $cardNumber !== "") {
    $last4 = substr($cardNumber, -4);
    $cardDisplay = "**** **** **** " . $last4;
  }

  echo "<h1>Reservation Confirmed</h1>";

  echo "<p>Thank you, <strong>" . htmlspecialchars($customerName) . "</strong>.</p>";
  echo "<p>Your reservation details are shown below:</p>";

  echo "<div class=\"reservation_summary\">";
  echo "<p><strong>Email:</strong> " . htmlspecialchars($customerEmail) . "</p>";
  echo "<p><strong>Payment method:</strong> " .
       ($payment === "card" ? "Pay now with card" : "Pay at the door") .
       "</p>";

  echo "<p><strong>Total tickets:</strong> " . htmlspecialchars($totalTickets) . "</p>";
  echo "<p><strong>Estimated total:</strong> $" . htmlspecialchars($totalPrice) . "</p>";

  if ($payment === "card") {
    echo "<p><strong>Card used:</strong> " . htmlspecialchars($cardDisplay) . "</p>";
    echo "<p><strong>Billing ZIP:</strong> " . htmlspecialchars($zip) . "</p>";
  }

  // Display cart content
  if (!empty($cartItems)) {
    echo "<h2>Your Tickets</h2>";
    echo "<ul class=\"cart_items_summary\">";
    foreach ($cartItems as $item) {
      $title = htmlspecialchars($item["name"] ?? "Event");
      $qty   = htmlspecialchars($item["quantity"] ?? "1");
      $price = htmlspecialchars($item["price"] ?? "0.00");

      echo "<li><strong>{$title}</strong> — Quantity: {$qty}, Price: \${$price}</li>";
    }
    echo "</ul>";
  }

  echo "</div>";

  echo "<p class=\"reservation_note\">
    This is a demo confirmation page. Your reservation has been recorded in the database,
    and in a full production version you could also receive a confirmation email.
  </p>";

  echo '<div class="result_links">';
  echo '<p><a href="events.html" class="result_link_btn">Browse more events</a></p>';
  echo '<p><a href="home.html" class="result_link_btn">Back to Home</a></p>';
  echo '</div>';
}
?>

</div>

<script src="app.js"></script>
</body>
</html>
