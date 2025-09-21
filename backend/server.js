const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());
const multer = require("multer");
const path = require("path");

const SECRET_KEY = "supersecretkey"; // change in production

// ================== DATABASE CONNECTION ==================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",   // your MySQL username
  password: "",   // your MySQL password
  database: "barangay_clearance_request"
});

db.connect((err) => {
  if (err) throw err;
  console.log("✅ MySQL Connected...");
});

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = decoded; // { user_id, role }
    next();
  });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // make sure "uploads" folder exists
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});


const upload = multer({ storage });
app.use("/uploads", express.static("uploads"));

// ================== REGISTER ==================
app.post("/api/register", async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
    [username, hashedPassword, role],
    (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ error: "Username already exists" });
        }
        return res.status(500).json(err);
      }
      res.json({ message: "User registered successfully", userId: result.insertId });
    }
  );
});

// ================== LOGIN ==================
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  db.query("SELECT * FROM users WHERE username = ?", [username], async (err, results) => {
    if (err) return res.status(500).json(err);
    if (results.length === 0) return res.status(400).json({ error: "Invalid username or password" });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid username or password" });

    if (!user.is_active) return res.status(403).json({ error: "Account is deactivated" });

    const token = jwt.sign(
      { user_id: user.user_id, role: user.role },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    // ✅ Now include user_id in response
    res.json({
      message: "Login successful",
      token,
      role: user.role,
      user_id: user.user_id
    });
  });
});

// GET all users
app.get("/api/users", (req, res) => {
  db.query("SELECT user_id, username, role, created_at FROM users", (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// DELETE user
app.delete("/api/users/:id", (req, res) => {
  const userId = req.params.id;
  db.query("DELETE FROM users WHERE user_id = ?", [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User deleted successfully" });
  });
});

// UPDATE user
app.put("/api/users/:id", async (req, res) => {
  const userId = req.params.id;
  const { username, password, role } = req.body;

  if (!username || !role) {
    return res.status(400).json({ error: "Username and role are required" });
  }

  let query = "UPDATE users SET username = ?, role = ?";
  const params = [username, role];

  if (password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    query += ", password = ?";
    params.push(hashedPassword);
  }

  query += " WHERE user_id = ?";
  params.push(userId);

  db.query(query, params, (err, result) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User updated successfully" });
  });
});

//============================== end of user endpoints ===================================


// ================== PROTECTED TEST ROUTE ==================
app.get("/api/protected", (req, res) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    res.json({ message: "Access granted", user: decoded });
  });
});


// ==================== residents ====================
// ✅ GET residents (filter by user_id if provided)

// GET logged-in resident's profile
app.get("/api/resident-profile", authenticateToken, (req, res) => {
  const userId = req.user.user_id;

  const sql = `
    SELECT 
      resident_id,
      first_name,
      middle_name,
      last_name,
      gender,
      birthdate,
      civil_status,
      national_id_no,
      address,
      contact_number,
      email,
      profile_picture
    FROM residents
    WHERE user_id = ?
    LIMIT 1
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Error fetching resident profile:", err);
      return res.status(500).json({ error: "Database query error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Resident profile not found" });
    }

    const resident = results[0];
    // Optionally, combine names for frontend convenience
    const full_name = `${resident.first_name} ${resident.middle_name ? resident.middle_name + " " : ""}${resident.last_name}`;

    res.json({
      resident_id: resident.resident_id,
      full_name,
      profile_pic: resident.profile_picture
    });
  });
});


app.get("/api/residents", (req, res) => {
  const { user_id } = req.query;

  let sql = "SELECT * FROM residents";
  let params = [];

  if (user_id) {
    sql += " WHERE user_id = ?";
    params.push(user_id);
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("Error fetching residents:", err);
      return res.status(500).json({ error: "Database query error" });
    }
    res.json(results);
  });
});

app.post("/api/residents", upload.single("profile_picture"), (req, res) => {
  const {
    user_id,
    first_name,
    middle_name,
    last_name,
    gender,
    birthdate,
    civil_status,
    national_id_no,
    address,
    contact_number,
    email,
  } = req.body;

  const profile_picture = req.file ? `/uploads/${req.file.filename}` : null;

  if (!user_id) {
    return res.status(400).json({ error: "user_id is required" });
  }

  // 🔎 Check if resident exists
  db.query("SELECT resident_id FROM residents WHERE user_id = ?", [user_id], (err, result) => {
    if (err) return res.status(500).json({ error: "Database error" });

    if (result.length > 0) {
      // 🔄 Update
      const updateSql = `
        UPDATE residents SET
          first_name=?, middle_name=?, last_name=?, gender=?, birthdate=?, civil_status=?,
          national_id_no=?, address=?, contact_number=?, email=?, profile_picture=?
        WHERE user_id=?`;
      db.query(
        updateSql,
        [
          first_name,
          middle_name,
          last_name,
          gender,
          birthdate,
          civil_status,
          national_id_no,
          address,
          contact_number,
          email,
          profile_picture,
          user_id,
        ],
        (err) => {
          if (err) return res.status(500).json({ error: "Update failed" });
          res.json({ message: "Resident updated successfully" });
        }
      );
    } else {
      // ➕ Insert
      const insertSql = `
        INSERT INTO residents 
        (user_id, first_name, middle_name, last_name, gender, birthdate, civil_status, national_id_no, address, contact_number, email, profile_picture)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      db.query(
        insertSql,
        [
          user_id,
          first_name,
          middle_name,
          last_name,
          gender,
          birthdate,
          civil_status,
          national_id_no,
          address,
          contact_number,
          email,
          profile_picture,
        ],
        (err, result) => {
          if (err) return res.status(500).json({ error: "Insert failed" });
          res.json({ message: "Resident added successfully", resident_id: result.insertId });
        }
      );
    }
  });
});

app.put("/api/residents/:resident_id", (req, res) => {
  const { resident_id } = req.params;
  const fields = req.body;
  const values = Object.values(fields);
  const columns = Object.keys(fields).map(k => `${k}=?`).join(", ");

  db.query(
    `UPDATE residents SET ${columns} WHERE resident_id=?`,
    [...values, resident_id],
    (err) => {
      if (err) return res.status(500).json({ error: "Update failed" });
      res.json({ message: "Resident updated successfully" });
    }
  );
});

app.delete("/api/residents/:resident_id", (req, res) => {
  const { resident_id } = req.params;
  db.query("DELETE FROM residents WHERE resident_id=?", [resident_id], (err) => {
    if (err) return res.status(500).json({ error: "Delete failed" });
    res.json({ message: "Resident deleted successfully" });
  });
});



//============================== end of residents endpoints ===================================


// =========================== clearance requests ===========================
app.post("/api/clearance-requests", authenticateToken, (req, res) => {
  const { document_type, purpose, status, reason_for_decline, payment_status, processed_by } =
    req.body;

  const userId = req.user.user_id;

  // ✅ Find resident profile
  db.query("SELECT resident_id FROM residents WHERE user_id = ?", [userId], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (results.length === 0)
      return res.status(400).json({ error: "Resident profile not found for this user" });

    const resident_id = results[0].resident_id;

    const sql = `
      INSERT INTO clearance_requests 
      (resident_id, document_type, purpose, status, reason_for_decline, payment_status, processed_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        resident_id,
        document_type,
        purpose,
        status || "Pending",
        reason_for_decline || null,
        payment_status || "Unpaid",
        processed_by || null,
      ],
      (err, result) => {
        if (err) return res.status(500).json({ error: "Failed to insert clearance request" });
        res.json({ message: "Clearance request submitted successfully", request_id: result.insertId });
      }
    );
  });
});


app.put("/api/clearance-requests/:id/status", authenticateToken, (req, res) => {
  const { id } = req.params;
  const { status, reason_for_decline } = req.body;

  const processed_by = req.user.user_id; // This is the approver!

  let sql = "UPDATE clearance_requests SET status = ?, processed_by = ?";
  const params = [status, processed_by];

  if (status === "Declined" && reason_for_decline) {
    sql += ", reason_for_decline = ?";
    params.push(reason_for_decline);
  } else if (status !== "Declined") {
    sql += ", reason_for_decline = NULL";
  }

  sql += " WHERE request_id = ?";
  params.push(id);

  db.query(sql, params, (err, result) => {
    if (err) {
      console.error("Error updating clearance request:", err);
      return res.status(500).json({ error: "Failed to update clearance request" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Request not found" });
    }
    res.json({ message: "Status updated successfully" });
  });
});



//============================== end of clearance request endpoints ===================================


// ================== FETCH ALL CLEARANCE REQUESTS ==================
app.get("/api/clearance-requests", (req, res) => {
  const sql = `
    SELECT cr.request_id, 
           CONCAT(r.first_name, ' ', COALESCE(r.middle_name, ''), ' ', r.last_name) AS full_name,
           cr.document_type, cr.purpose, cr.status, 
           cr.reason_for_decline, cr.payment_status, cr.processed_by, cr.requested_at
    FROM clearance_requests cr
    JOIN residents r ON cr.resident_id = r.resident_id
    ORDER BY cr.requested_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching clearance requests:", err);
      return res.status(500).json({ error: "Failed to fetch clearance requests" });
    }
    res.json(results);
  });
});

// ================== GET LOGGED-IN RESIDENT'S CLEARANCE REQUESTS ==================
app.get("/api/clearance-requests-for-user", authenticateToken, (req, res) => {
  const userId = req.user.user_id; // Logged-in resident's ID

  const sql = `
    SELECT 
      cr.request_id, 
      CONCAT(r.first_name, ' ', COALESCE(r.middle_name, ''), ' ', r.last_name) AS full_name,
      cr.document_type, 
      cr.purpose, 
      cr.status, 
      cr.reason_for_decline, 
      cr.payment_status, 
      u.username AS processed_by_username,  -- Approver's username
      cr.requested_at
    FROM clearance_requests cr
    JOIN residents r ON cr.resident_id = r.resident_id
    LEFT JOIN users u ON cr.processed_by = u.user_id  -- Correctly get approver
    WHERE r.user_id = ?   -- Only requests for this resident
    ORDER BY cr.requested_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Error fetching clearance requests for user:", err);
      return res.status(500).json({ error: "Failed to fetch clearance requests" });
    }
    res.json(results);
  });
});


// ========================== clearance ==========================
app.post("/api/clearances", authenticateToken, (req, res) => {
  const { request_id, valid_until, remarks } = req.body;
  const issued_by = req.user.user_id;

  if (!request_id || !valid_until) {
    return res.status(400).json({ error: "request_id and valid_until are required" });
  }

  // Check if clearance already exists
  const checkSql = "SELECT * FROM clearances WHERE request_id = ?";
  db.query(checkSql, [request_id], (err, results) => {
    if (err) {
      console.error("Error checking existing clearance:", err);
      return res.status(500).json({ error: "Failed to check existing clearance" });
    }

    if (results.length > 0) {
      return res.status(409).json({ error: "Clearance already issued for this request", clearance: results[0] });
    }

    // Auto-generate reference number
    const now = new Date();
    const refNo = `CLR-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${Math.floor(Math.random()*1000)}`;

    // Insert clearance
    const sql = `
      INSERT INTO clearances
      (request_id, reference_no, issued_by, valid_until, remarks)
      VALUES (?, ?, ?, ?, ?)
    `;
    db.query(sql, [request_id, refNo, issued_by, valid_until, remarks || null], (err2, result) => {
      if (err2) {
        console.error("Error creating clearance:", err2);
        return res.status(500).json({ error: "Failed to create clearance" });
      }

      // Update request status
      const updateSql = "UPDATE clearance_requests SET status = ?, processed_by = ? WHERE request_id = ?";
      db.query(updateSql, ["Approved", issued_by, request_id], (err3) => {
        if (err3) {
          console.error("Error updating request status:", err3);
          return res.status(500).json({ error: "Failed to update request status" });
        }

        res.json({ message: "Clearance issued successfully", clearance_id: result.insertId, reference_no: refNo });
      });
    });
  });
});

// ====================== GET ALL CLEARANCES ======================
app.get("/api/clearances", authenticateToken, (req, res) => {
  const sql = `
    SELECT 
      c.clearance_id, 
      c.reference_no, 
      c.valid_until, 
      c.remarks,
      c.issued_by, 
      cr.request_id, 
      cr.status AS request_status,
      CONCAT(r.first_name, ' ', COALESCE(r.middle_name, ''), ' ', r.last_name) AS resident_name,
      cr.document_type, 
      cr.purpose
    FROM clearances c
    JOIN clearance_requests cr ON c.request_id = cr.request_id
    JOIN residents r ON cr.resident_id = r.resident_id
    ORDER BY c.clearance_id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching clearances:", err);
      return res.status(500).json({ error: "Failed to fetch clearances" });
    }
    res.json(results);
  });
});

// ====================== UPDATE CLEARANCE ======================
app.put("/api/clearances/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const { valid_until, remarks } = req.body;
  const updated_by = req.user.user_id;

  if (!valid_until) {
    return res.status(400).json({ error: "valid_until is required" });
  }

  const sql = `
    UPDATE clearances
    SET valid_until = ?, remarks = ?, issued_by = ?
    WHERE clearance_id = ?
  `;

  db.query(sql, [valid_until, remarks || null, updated_by, id], (err, result) => {
    if (err) {
      console.error("Error updating clearance:", err);
      return res.status(500).json({ error: "Failed to update clearance" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Clearance not found" });
    }

    res.json({ message: "Clearance updated successfully" });
  });
});


// DELETE /api/clearances/:id
app.delete("/api/clearances/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM clearances WHERE clearance_id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error deleting clearance:", err);
      return res.status(500).json({ error: "Failed to delete clearance" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Clearance not found" });
    }
    res.json({ message: "Clearance deleted successfully" });
  });
});




//============================== end of clearance endpoints ===================================


// ================== START SERVER ==================
app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});
