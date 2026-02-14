require("dotenv").config();
const express = require("express");
const session = require("express-session");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

app.set("trust proxy", 1);

app.use(session({
  secret: process.env.SESSION_SECRET || "alpha_secret",
  resave: false,
  saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());

/* ================= GOOGLE LOGIN ================= */

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
},
(accessToken, refreshToken, profile, done) => {
  const users = JSON.parse(fs.readFileSync("users.json"));
  let user = users.find(u => u.googleId === profile.id);

  if (!user) {
    user = {
      id: uuidv4(),
      googleId: profile.id,
      name: profile.displayName,
      email: profile.emails[0].value,
      role: "customer"
    };
    users.push(user);
    fs.writeFileSync("users.json", JSON.stringify(users, null, 2));
  }

  return done(null, user);
}));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

app.get("/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get("/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => res.redirect("/")
);

app.get("/logout", (req, res) => {
  req.logout(() => res.redirect("/"));
});

/* ================= PRODUCT UPLOAD ================= */

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });

app.post("/add-product", upload.array("images", 3), (req, res) => {
  if (!req.user || req.user.role !== "owner") return res.status(403).send("Unauthorized");

  const products = JSON.parse(fs.readFileSync("products.json"));

  const newProduct = {
    id: uuidv4(),
    name: req.body.name,
    category: req.body.category,
    price: Number(req.body.price),
    sizes: req.body.sizes.split(","),
    images: req.files.map(file => "/uploads/" + file.filename)
  };

  products.push(newProduct);
  fs.writeFileSync("products.json", JSON.stringify(products, null, 2));

  res.json({ message: "Product Added" });
});

app.get("/products", (req, res) => {
  const products = JSON.parse(fs.readFileSync("products.json"));
  res.json(products);
});

/* ================= ORDERS ================= */

app.post("/create-order", (req, res) => {
  if (!req.user) return res.status(401).send("Login Required");

  const orders = JSON.parse(fs.readFileSync("orders.json"));

  const newOrder = {
    id: uuidv4(),
    user: req.user.email,
    products: req.body.products,
    total: req.body.total,
    status: "Received",
    tracking: ""
  };

  orders.push(newOrder);
  fs.writeFileSync("orders.json", JSON.stringify(orders, null, 2));

  res.json({ message: "Order Created", orderId: newOrder.id });
});

app.get("/orders", (req, res) => {
  if (!req.user) return res.status(401).send("Unauthorized");

  const orders = JSON.parse(fs.readFileSync("orders.json"));
  res.json(orders);
});

app.post("/update-order", (req, res) => {
  if (!req.user || req.user.role !== "staff") return res.status(403).send("Unauthorized");

  const orders = JSON.parse(fs.readFileSync("orders.json"));
  const order = orders.find(o => o.id === req.body.id);

  if (order) {
    order.status = req.body.status;
    order.tracking = req.body.tracking;
    fs.writeFileSync("orders.json", JSON.stringify(orders, null, 2));
  }

  res.json({ message: "Updated" });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("The Alpha running");
});
