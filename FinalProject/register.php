<!DOCTYPE HTML>
<html>
<head>
  <meta charset="UTF-8">
  <title>Registration</title>
  <link rel="stylesheet" href="main.css" />
</head>
<body class="registration-page">

<?php
// connect to SQLite
try {
    // LOCAL MAMP: users.db in same folder
    //$path = "databases";
    //$db = new SQLite3($path . 'users.db');

    // ON i6
    $path = "/home/xl4366/databases";
    $db   = new SQLite3($path . '/users.db');

} catch (Exception $e) {
    echo "DB connection error: " . $e->getMessage();
    exit();
}

// create table if not exists
$sqlCreate = "
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user TEXT NOT NULL,
    password TEXT NOT NULL
);
";

try {
    $db->exec($sqlCreate);
} catch (Exception $e) {
    echo "Table error: " . $e->getMessage();
}

// read form values
$user = $_POST['user'] ?? "";
$password = $_POST['password'] ?? "";

// simple validation
if ($user === "" || $password === "") {
    echo "<p>Please enter both username and password.</p>";
} else {
    // insert into table
    $sqlInsert = "INSERT INTO users (user, password)
                  VALUES (:user, :password)";

    try {
        $stmt = $db->prepare($sqlInsert);
        $stmt->bindValue(':user', $user, SQLITE3_TEXT);
        $stmt->bindValue(':password', $password, SQLITE3_TEXT);
        $stmt->execute();

        echo "<p>Registration successful for <strong>" .
             htmlspecialchars($user) . "</strong>.</p>";
    } catch (Exception $e) {
        echo "Insert error: " . $e->getMessage();
    }
}

// close db
$db->close();
unset($db);

// Result navigation links so user can go back to main site
echo '<div class="result_links">';
echo '<p><a href="home.html" class="result_link_btn">Back to Home</a></p>';
echo '<p><a href="events.html" class="result_link_btn">View Events</a></p>';
echo '<p class="result_link_sub">
        <a href="registration.html">Register again</a> | 
        <a href="login.html">Go to Login</a>
      </p>';
echo '</div>';

?>
</body>
</html>
