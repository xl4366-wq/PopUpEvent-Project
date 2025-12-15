<!DOCTYPE HTML>
<html>
<head>
  <meta charset="UTF-8">
  <title>Login</title>
  <link rel="stylesheet" href="main.css" />
</head>
<body class="login-page">

<?php
// only run when form submitted
if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $user = $_POST['user'] ?? "";
    $password = $_POST['password'] ?? "";

    if ($user === "" || $password === "") {
        echo "<p>Please enter both username and password.</p>";
    } else {
        // connect to SQLite
        try {
            // LOCAL MAMP
            //$path = "databases";
            //$db = new SQLite3($path . 'users.db');
            $path = "/home/xl4366/databases";
            $db   = new SQLite3($path . '/users.db');

        } catch (Exception $e) {
            echo "DB connection error: " . $e->getMessage();
            exit();
        }

        // select matching row
        $sqlSelect = "SELECT * FROM users
                      WHERE user = :user AND password = :password";

        try {
            $stmt = $db->prepare($sqlSelect);
            $stmt->bindValue(':user', $user, SQLITE3_TEXT);
            $stmt->bindValue(':password', $password, SQLITE3_TEXT);
            $result = $stmt->execute();
            $row = $result->fetchArray(SQLITE3_ASSOC);

            if ($row) {
                echo "<p>Login successful. Welcome, <strong>" .
                     htmlspecialchars($user) . "</strong>.</p>";
            } else {
                echo "<p>Invalid username or password.</p>";
            }
        } catch (Exception $e) {
            echo "Select error: " . $e->getMessage();
        }

        $db->close();
        unset($db);
    }
} else {
    echo "<p>No form data submitted.</p>";
}

// Result navigation links so user can go back to main site
echo '<div class="result_links">';
echo '<p><a href="home.html" class="result_link_btn">Back to Home</a></p>';
echo '<p><a href="events.html" class="result_link_btn">View Events</a></p>';
echo '<p class="result_link_sub">
        <a href="login.html">Login</a> | 
        <a href="registration.html">Sign Up</a>
      </p>';
echo '</div>';

?>
</body>
</html>

