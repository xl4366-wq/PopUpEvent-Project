<!DOCTYPE HTML>
<html>
<head>
  <meta charset="UTF-8">
  <title>Add Event Result</title>
  <link rel="stylesheet" href="main.css" />
</head>
<body class="registration-page">

<?php
// only run when form submitted
if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $name        = trim($_POST["name"]        ?? "");
    $time        = trim($_POST["time"]        ?? "");
    $type        = trim($_POST["type"]        ?? "");
    $location    = trim($_POST["location"]    ?? "");
    $description = trim($_POST["description"] ?? "");
    $image       = trim($_POST["image"]       ?? "");
    $price       = floatval($_POST["price"]   ?? 0);

    if ($name === "" || $time === "" || $type === "" || $location === "") {
        echo "<p>Please fill in all required fields (name, time, type, location).</p>";
    } else {
        // connect to SQLite
        try {
            $path = "/home/xl4366/databases";
            $db   = new SQLite3($path . "/events.db");
        } catch (Exception $e) {
            echo "<p>DB connection error: " . htmlspecialchars($e->getMessage()) . "</p>";
            exit();
        }

        // insert new event
        $sqlInsert = "
            INSERT INTO events (name, time, type, description, image, location, price)
            VALUES (:name, :time, :type, :description, :image, :location, :price)
        ";

        try {
            $stmt = $db->prepare($sqlInsert);
            $stmt->bindValue(":name",        $name,        SQLITE3_TEXT);
            $stmt->bindValue(":time",        $time,        SQLITE3_TEXT);
            $stmt->bindValue(":type",        $type,        SQLITE3_TEXT);
            $stmt->bindValue(":description", $description, SQLITE3_TEXT);
            $stmt->bindValue(":image",       $image,       SQLITE3_TEXT);
            $stmt->bindValue(":location",    $location,    SQLITE3_TEXT);
            $stmt->bindValue(":price",       $price,       SQLITE3_FLOAT);

            $stmt->execute();

            echo "<p>New event <strong>" . htmlspecialchars($name) . "</strong> has been added successfully.</p>";

        } catch (Exception $e) {
            echo "<p>Insert error: " . htmlspecialchars($e->getMessage()) . "</p>";
        }

        $db->close();
        unset($db);
    }
} else {
    echo "<p>No form data submitted.</p>";
}

// Result navigation links
echo '<div class="result_links">';
echo '  <p><a href="events.html" class="result_link_btn">Back to Events</a></p>';
echo '  <p><a href="home.html" class="result_link_btn">Back to Home</a></p>';
echo '  <p class="result_link_sub">
            <a href="login.html">Login</a> |
            <a href="registration.html">Sign Up</a>
        </p>';
echo '</div>';
?>

</body>
</html>
