<!DOCTYPE HTML>
<html>
<head>
  <meta charset="UTF-8">
  <title>Search Events</title>
  <link rel="stylesheet" href="main.css" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body class="login-page">

<?php
// Show PHP errors on this page (for debugging)
ini_set('display_errors', 1);
error_reporting(E_ALL);

$results = array();

// Connect to SQLite database
$path = "/home/xl4366/databases";
$db   = new SQLite3($path . "/events.db");
if (!$db) {
    echo "<p>DB connection error.</p>";
} else {
    // Read search keyword from query string
    $q = isset($_GET["q"]) ? trim($_GET["q"]) : "";
}

// If DB opened successfully and user entered a keyword, run the query
if ($db && $q !== "") {

    $sql = "
        SELECT *
        FROM events
        WHERE name        LIKE :q
           OR description LIKE :q
           OR location    LIKE :q
        ORDER BY id DESC
    ";

    $stmt = $db->prepare($sql);
    if (!$stmt) {
        echo "<p>Prepare error: " . htmlspecialchars($db->lastErrorMsg()) . "</p>";
    } else {
        $likeParam = "%" . $q . "%";
        $stmt->bindValue(":q", $likeParam, SQLITE3_TEXT);
        $res = $stmt->execute();
        if (!$res) {
            echo "<p>Execute error: " . htmlspecialchars($db->lastErrorMsg()) . "</p>";
        } else {
            while ($row = $res->fetchArray(SQLITE3_ASSOC)) {
                $results[] = $row;
            }
        }
    }
}

// If $q 没定义（比如 DB 连接失败），保证有变量
if (!isset($q)) {
    $q = "";
}
?>

<div class="auth-card" style="max-width: 1000px; width: 100%; margin: 40px auto;">
  <h1 class="auth-title">Search Results</h1>

  <!-- Search form -->
  <form action="search.php" method="get" class="auth-form" style="margin-bottom: 16px;">
      <label class="auth-label" for="search-q">Search keyword</label>
      <input
        type="text"
        id="search-q"
        name="q"
        class="auth-input"
        placeholder="Type event name, location, or keyword..."
        value="<?= htmlspecialchars($q) ?>"
      >
      <div class="auth-actions" style="margin-top: 10px;">
        <input type="submit" value="Search" class="auth-button primary">
      </div>
  </form>

  <p class="auth-subtitle" style="margin-top: 8px;">
    <?php if ($q === ""): ?>
      Please enter a keyword to search events.
    <?php else: ?>
      Showing results for: <strong><?= htmlspecialchars($q) ?></strong>
    <?php endif; ?>
  </p>

  <div class="events_page" style="margin-top: 20px; padding: 0;">
    <div class="events_grid">
      <?php if ($q !== "" && empty($results)): ?>
        <p>No matching events found.</p>
      <?php elseif ($q !== ""): ?>
        <?php foreach ($results as $ev): ?>
          <div class="event_card">
            <div class="event_image"
                 style="background-image:url('<?= htmlspecialchars($ev["image"]) ?>')">
            </div>

            <a class="event_title">
              <?= htmlspecialchars($ev["name"]) ?>
            </a>

            <p class="event_time">
              <?= htmlspecialchars($ev["time"]) ?>
            </p>

            <p class="event_location">
              📍 <?= htmlspecialchars($ev["location"]) ?>
            </p>

            <p class="event_description">
              <?= htmlspecialchars($ev["description"]) ?>
            </p>

            <p class="event_price">
              <?php if (isset($ev["price"]) && $ev["price"] > 0): ?>
                $<?= number_format($ev["price"], 2) ?> per ticket
              <?php else: ?>
                Free event
              <?php endif; ?>
            </p>
          </div>
        <?php endforeach; ?>
      <?php endif; ?>
    </div>
  </div>

  <!-- Navigation links -->
  <div class="result_links" style="margin-top: 24px;">
    <p><a href="events.html" class="result_link_btn">Back to Events</a></p>
    <p><a href="home.html" class="result_link_btn">Back to Home</a></p>
    <p class="result_link_sub">
      <a href="login.html">Login</a> |
      <a href="registration.html">Sign Up</a>
    </p>
  </div>
</div>

</body>
</html>
