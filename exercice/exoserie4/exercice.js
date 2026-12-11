<?php
session_start();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Login - Attendance System</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; background: #f4f6f9; }
    .box { max-width: 380px; margin: auto; background: #fff; padding: 24px; border-radius: 8px; }
    .field { margin-bottom: 14px; }
    label { display: block; font-weight: bold; margin-bottom: 5px; }
    input { width: 100%; padding: 8px; box-sizing: border-box; }
    button { width: 100%; padding: 10px; background: #004080; color: #fff; border: none; cursor: pointer; }
    .error { color: #b00020; font-weight: bold; margin-bottom: 12px; }
  </style>
</head>
<body>
  <div class="box">
    <h2>Sign In</h2>

    <?php if (!empty($_SESSION["login_error"])): ?>
      <p class="error"><?php echo htmlspecialchars($_SESSION["login_error"]); ?></p>
      <?php unset($_SESSION["login_error"]); ?>
    <?php endif; ?>

    <form action="check_login.php" method="POST">
      <div class="field">
        <label for="username">Username</label>
        <input type="text" id="username" name="username" required>
      </div>

      <div class="field">
        <label for="password">Password</label>
        <input type="password" id="password" name="password" required>
      </div>

      <button type="submit">Log In</button>
    </form>
  </div>
</body>
</html>
<?php
session_start();

$host = "localhost";
$user = "root";
$pass = "";
$dbName = "attendance";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: login.php");
    exit;
}

$username = trim($_POST["username"] ?? "");
$password = $_POST["password"] ?? "";

if ($username === "" || $password === "") {
    $_SESSION["login_error"] = "Please enter both username and password.";
    header("Location: login.php");
    exit;
}

// 1. Connect to attendance database
$conn = new mysqli($host, $user, $pass, $dbName);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// 2 & 3. Search user in user_account table
$stmt = $conn->prepare("SELECT user_id, username, password, role FROM user_account WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();
$account = $result->fetch_assoc();

// 4. Verify password against stored hash
if ($account && password_verify($password, $account["password"])) {
    // 5. Start/regenerate session and store user session variables
    session_regenerate_id(true);
    $_SESSION["user_id"] = $account["user_id"];
    $_SESSION["username"] = $account["username"];
    $_SESSION["role"] = $account["role"];

    // Redirect by role
    switch ($account["role"]) {
        case "student":
            header("Location: student.php");
            break;
        case "prof":
            header("Location: professor.php");
            break;
        case "admin":
            header("Location: admin.php");
            break;
        default:
            $_SESSION["login_error"] = "Unauthorized role.";
            header("Location: login.php");
            break;
    }
    exit;
} else {
    // 6. Display error message on invalid credentials
    $_SESSION["login_error"] = "Invalid username or password.";
    header("Location: login.php");
    exit;
}

$stmt->close();
$conn->close();
?>


// exo 5

<?php
// 1. Start PHP session
session_start();

// 2. Check whether the user is authenticated
if (!isset($_SESSION["user_id"], $_SESSION["username"], $_SESSION["role"])) {
    header("Location: login.php");
    exit;
}

// 3 & 4. Check role ('prof') and enforce access rules
if ($_SESSION["role"] !== "prof") {
    if ($_SESSION["role"] === "student") {
        header("Location: student.php");
    } elseif ($_SESSION["role"] === "admin") {
        header("Location: admin.php");
    } else {
        header("Location: login.php");
    }
    exit;
}

// User is authenticated and has the professor role
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Professor Session Management</title>
</head>
<body>
  <h1>Session Management</h1>
  <p>Welcome, Professor <?php echo htmlspecialchars($_SESSION["username"]); ?>.</p>
</body>
</html>