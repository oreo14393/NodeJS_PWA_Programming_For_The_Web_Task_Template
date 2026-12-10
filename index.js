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
let bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: false }));
const express = require("express");
const path = require("path");
const app = express();
const bcrypt = require("bcrypt");
const users = [];
app.get("/users", (req, res) => {
  res.json(users);
});
app.get("/users", (req, res) => {});
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/users", async (req, res) => {
  try {
    const salt = await bycrypt.genSalt();
    const hashedPassword = await bycrypt.hash(req.body.password, salt);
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

app.post("/add.html", function (req, res) {
  db.serialize(() => {
    db.run(
      "INSERT INTO contact_list(email,name) VALUES(?,?)",
      [req.body.email, req.body.name],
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

app.listen(5000, () =>
  console.log(
    "Server is running on Port 5000, visit http://localhost:5000/ or http://127.0.0.1:5000 to access your website",
  ),
);
