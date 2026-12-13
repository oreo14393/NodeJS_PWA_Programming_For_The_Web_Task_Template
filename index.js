const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("database/data_source.db");

let myString = "[\n";
db.all("SELECT * FROM extension", function (err, rows) {
  let myCounter = 0;
  rows.forEach(function (row) {
    // for debugging
    // console.log(row.extID + ": " + row.name + ": " + row.hyperlink + ": " + row.about + ": " + row.image + ": " + row.language);
    myString =
      myString +
      '{\n"extID":' +
      row.extID +
      ',\n"name":"' +
      row.name +
      '",\n"hyperlink":"' +
      row.hyperlink +
      '",\n"about":"' +
      row.about +
      '",\n"image":"' +
      row.image +
      '",\n"language":"' +
      row.language;
    myCounter++;
    if (myCounter == rows.length) {
      myString = myString + '"\n}\n';
    } else {
      myString = myString + '"\n},\n';
    }
  });

  // console.log(myString);
  var fs = require("fs");
  fs.writeFile("public/frontEndData.json", myString + "]", function (err) {
    if (err) {
      console.log(err);
    }
  });
});

// Insert additional backend js above the express server configuration

const express = require("express");
const path = require("path");
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
const bcrypt = require("bcrypt");
const users = [];
app.get("/api/random-quote", (req, res) => {
  db.get(
    "SELECT quote FROM quotes ORDER BY RANDOM() LIMIT 1",
    [],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!row) {
        return res.status(404).json({ error: "No quotes found" });
      }

      res.json(row);
    },
  );
});
app.get("/users", (req, res) => {
  res.json(users);
});
app.get("/users", (req, res) => {});
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.post("/api/quotes", (req, res) => {
  const quote = req.body.quote;

  db.run("INSERT INTO quotes (quote) VALUES (?)", [quote], function (err) {
    if (err) {
      return res.status(500).send(err.message);
    }

    res.redirect("/add.html");
  });
});
app.post("/users", async (req, res) => {
  try {
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(req.body.password, salt);
    console.log(salt);
    console.log(hashedPassword);
    const user = { name: req.body.name, password: hashedPassword };
    users.push(user);
    res.status(201).send();
    let bodyParser = require("body-parser");
    app.use(bodyParser.urlencoded({ extended: false }));
  } catch {
    res.status(500).send();
  }
});

app.get("/", function (req, res) {
  res.sendFile(path.join(__dirname, "public/index.html"));
});

// Add this route to serve the add.html page
app.get("/add.html", function (req, res) {
  res.sendFile(path.join(__dirname, "public/add.html"));
});
app.post("/api/quotes", (req, res) => {
  const quote = req.body.quote;

  db.run("INSERT INTO quotes (quote) VALUES (?)", [quote], function (err) {
    if (err) {
      return res.status(500).send(err.message);
    }

    res.redirect("/add.html");
  });
});
app.post("/add.html", function (req, res) {
  db.serialize(() => {
    db.run(
      "INSERT INTO contact_list(email,name) VALUES(?,?)",
      [req.body.email],
      function (err) {
        if (err) {
          // Handle duplicate email error
          if (err.message.includes("UNIQUE constraint failed")) {
            return res.send(
              "This email is already registered in our distribution list.",
            );
          }
          return console.log(err.message);
        }
        res.send(
          "Thank you " +
            req.body.name +
            ", we have added your email " +
            req.body.email +
            " to our distribution list.",
        );
      },
    );
  });
});
app.use(express.json());

// get one random quote
app.get("/api/quotes", (req, res) => {
  db.get("SELECT quote FROM quotes ORDER BY RANDOM() LIMIT 1", (err, row) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json({ quote: row ? row.quote : "No quotes yet. Add one!" });
  });
});

// save a new quote
app.post("/api/quotes", (req, res) => {
  const quote = String(req.body.quote || "").trim();
  if (!quote) return res.status(400).json({ error: "Quote is empty" });

  db.run("INSERT INTO quotes (quote) VALUES (?)", [quote], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.status(201).json({ ok: true });
  });
});

app.listen(5000, () =>
  console.log(
    "Server is running on Port 5000, visit http://localhost:5000/ or http://127.0.0.1:5000 to access your website",
  ),
);
app.post("/api/quotes", (req, res) => {
  const quote = req.body.quote;

  db.run("INSERT INTO quotes (quote) VALUES (?)", [quote], function (err) {
    if (err) {
      return res.status(500).send(err.message);
    }

    res.redirect("/add.html");
  });
});
