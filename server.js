const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const path = require("path");

const app = express();

app.use(express.json());
app.use(cors());

app.use(express.static(path.join(__dirname, "images")));

// ─────────────────────────────────────────────
// Fake Database
// ─────────────────────────────────────────────

const users = [];

const contactMessages = [];

const products = [
  {
    item_id: 1,
    name: "Espresso",
    category: "Coffee",
    description: "Strong espresso shot",
    image: "espresso.jpg",
    price: 2.5,
  },
  {
    item_id: 2,
    name: "Latte",
    category: "Coffee",
    description: "Creamy latte coffee",
    image: "latte.jpg",
    price: 4,
  },
  {
    item_id: 3,
    name: "Cappuccino",
    category: "Coffee",
    description: "Foamy cappuccino",
    image: "cappuccino.jpg",
    price: 4.5,
  },
  {
    item_id: 4,
    name: "Iced Coffee",
    category: "Cold Drinks",
    description: "Cold refreshing coffee",
    image: "iced-coffee.jpg",
    price: 3.5,
  },
];

// ─────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────

app.get("/", (req, res) => {
  res.send("Coffee Store API is running");
});

// Get all products
app.get("/items", (req, res) => {
  res.json(products);
});

// Get categories
app.get("/categories", (req, res) => {
  const categories = [...new Set(products.map((p) => p.category))];

  res.json(categories);
});

// Product details
app.get("/items/details", (req, res) => {
  res.json(products);
});

// Related products
app.get("/items/related/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const related = products
    .filter((p) => p.item_id !== id)
    .slice(0, 3);

  res.json(related);
});

// Single product
app.get("/items/detail/:identifier", (req, res) => {
  const identifier = req.params.identifier;

  const product = products.find(
    (p) =>
      p.item_id == identifier ||
      p.name.toLowerCase() === identifier.toLowerCase()
  );

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  res.json(product);
});

// Products by category
app.get("/items/details/:category", (req, res) => {
  const category = req.params.category;

  const filtered = products.filter(
    (p) => p.category.toLowerCase() === category.toLowerCase()
  );

  res.json(filtered);
});

// Product by ID
app.get("/items/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const product = products.find((p) => p.item_id === id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  res.json(product);
});

// ─────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────

// Signup
app.post("/auth/signup", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  const existingUser = users.find((u) => u.email === email);

  if (existingUser) {
    return res.status(400).json({
      message: "User already exists",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = {
    id: users.length + 1,
    name,
    email,
    password: hashedPassword,
  };

  users.push(newUser);

  res.status(201).json({
    message: "Account created successfully",
  });
});

// Login
app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find((u) => u.email === email);

  if (!user) {
    return res.status(400).json({
      message: "Invalid credentials",
    });
  }

  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return res.status(400).json({
      message: "Invalid credentials",
    });
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
});

// Delete account
app.delete("/auth/delete/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const index = users.findIndex((u) => u.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  users.splice(index, 1);

  res.json({
    message: "Account deleted successfully",
  });
});

// Update profile
app.put("/auth/update/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const { name, email } = req.body;

  const user = users.find((u) => u.id === id);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  user.name = name;
  user.email = email;

  res.json({
    message: "Profile updated successfully",
  });
});

// ─────────────────────────────────────────────
// Contact
// ─────────────────────────────────────────────

app.post("/contact", (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  const newMessage = {
    id: contactMessages.length + 1,
    name,
    email,
    message,
    createdAt: new Date(),
  };

  contactMessages.push(newMessage);

  res.status(201).json({
    message: "Message sent successfully",
  });
});

// ─────────────────────────────────────────────
// Server
// ─────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});