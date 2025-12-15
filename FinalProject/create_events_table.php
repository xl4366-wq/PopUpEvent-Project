<!DOCTYPE HTML>
<html>
<head>
  <meta charset="UTF-8">
  <title>Init Events Table</title>
  <link rel="stylesheet" href="main.css" />
</head>
<body class="registration-page">

<?php
// Show errors for debugging
ini_set('display_errors', 1);
error_reporting(E_ALL);

echo "<h2>Initialize events table</h2>";

try {
    $path = "/home/xl4366/databases";
    $db   = new SQLite3($path . "/events.db");
} catch (Exception $e) {
    echo "<p>DB connection error: " . htmlspecialchars($e->getMessage()) . "</p>";
    exit();
}

// Create table if it does not exist
$sql = "
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    time TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    image TEXT,
    location TEXT NOT NULL,
    price REAL DEFAULT 0
);
";

if ($db->exec($sql)) {
    echo "<p>Table <strong>events</strong> created or already exists.</p>";
} else {
    echo "<p>Error creating table: " . htmlspecialchars($db->lastErrorMsg()) . "</p>";
}

$db->close();
unset($db);

echo '<p><a href=\"events.html\" class=\"result_link_btn\">Back to Events</a></p>';
?>

</body>
</html>
