<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Contact</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>

<body>

<header class="top_bar">
  <button class="menu_btn" id="menuToggle">
    <span></span>
    <span></span>
    <span></span>
  </button>

  <div class="page_title">Contact</div>

  <div class="login_area">
    <a href="login.html" class="login_btn">Log In</a>
    <a href="registration.html" class="signup_btn">Sign Up</a>
  </div>

  <nav class="nav_menu" id="menuPanel">
    <a href="home.html">Home</a>
    <a href="events.html">Events</a>
    <a href="contact.php">Contact</a>
    <a href="cart.html">Cart</a>
  </nav>
</header>

<div class="contact_section">
  <h1>Contact Us</h1>
  <p>If you have any questions, please contact us below!</p>

<?php

$messageSent = false;
$error = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $name    = trim($_POST["name"]    ?? "");
    $email   = trim($_POST["email"]   ?? "");
    $phone   = trim($_POST["phone"]   ?? "");
    $message = trim($_POST["message"] ?? "");

    if ($name !== "" && $email !== "" && $message !== "") {

        if (strpos($email, "@") === false) {
            $error = "Please enter a valid email address.";
        } 
        else {
            try {
                // Connect or create DB
                $path = "/home/xl4366/databases";
                $db   = new SQLite3($path . "/Contact.db");

                // Create table if not exists
                $createSql = "CREATE TABLE IF NOT EXISTS contact_messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    phone TEXT,
                    message TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )";
                $db->exec($createSql);

                // Insert new message
                $stmt = $db->prepare(
                    "INSERT INTO contact_messages
                    (name, email, phone, message, created_at)
                    VALUES (:name, :email, :phone, :message, :created_at)"
                );

                $stmt->bindValue(":name", $name, SQLITE3_TEXT);
                $stmt->bindValue(":email", $email, SQLITE3_TEXT);
                $stmt->bindValue(":phone", $phone, SQLITE3_TEXT);
                $stmt->bindValue(":message", $message, SQLITE3_TEXT);
                $stmt->bindValue(":created_at", date("Y-m-d H:i:s"), SQLITE3_TEXT);

                $stmt->execute();
                $messageSent = true;

            } catch (Exception $e) {
                error_log("Contact DB error: " . $e->getMessage());
                $error = "There was a problem saving your message. Please try again.";
            }
        }
        
    } else {
        $error = "Please fill out all required fields.";
    }
}

// Show success or error
if ($messageSent) {
    echo '<p class="success_msg">Thank you! Your message has been sent.</p>';
} elseif ($error !== "") {
    echo '<p class="error_msg">' . htmlspecialchars($error) . '</p>';
}

?>

  <!-- Contact Form -->
  <form class="form_container" method="POST" action="contact.php">
    <label>Name</label>
    <input type="text" name="name" required>

    <label>Email</label>
    <input type="email" name="email" required>

    <label>Phone</label>
    <input type="text" name="phone">

    <label>Message</label>
    <textarea name="message" required></textarea>

    <button type="submit" class="submit_button">Submit</button>
  </form>
</div>

<script src="app.js"></script>
</body>
</html>
