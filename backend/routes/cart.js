import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { carts } from "../data/users.js";
import { products } from "../data/products.js";

const router = express.Router();

// Get user's cart
router.get("/", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const cart = carts[userId] || { items: [] };

    // Populate product details
    const populatedItems = cart.items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return {
          ...item,
          product: product || null,
        };
      })
      .filter((item) => item.product !== null);

    // Calculate totals
    const subtotal = populatedItems.reduce((sum, item) => {
      return sum + item.product.price * item.quantity;
    }, 0);

    res.json({
      items: populatedItems,
      itemCount: populatedItems.length,
      subtotal: Math.round(subtotal * 100) / 100,
      total: Math.round(subtotal * 100) / 100, // Add taxes/shipping later
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Add item to cart
router.post("/", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "Product ID is required" });
    }

    // Check if product exists
    const product = products.find((p) => p.id === parseInt(productId));
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Initialize cart if not exists
    if (!carts[userId]) {
      carts[userId] = { items: [] };
    }

    // Check if item already in cart
    const existingItem = carts[userId].items.find(
      (item) => item.productId === parseInt(productId),
    );

    if (existingItem) {
      existingItem.quantity += parseInt(quantity);
    } else {
      carts[userId].items.push({
        productId: parseInt(productId),
        quantity: parseInt(quantity),
      });
    }

    res.json({
      message: "Item added to cart",
      cart: carts[userId],
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update cart item quantity
router.put("/:productId", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const productId = parseInt(req.params.productId);
    const { quantity } = req.body;

    if (!carts[userId]) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = carts[userId].items.find((i) => i.productId === productId);
    if (!item) {
      return res.status(404).json({ message: "Item not in cart" });
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      carts[userId].items = carts[userId].items.filter(
        (i) => i.productId !== productId,
      );
    } else {
      item.quantity = parseInt(quantity);
    }

    res.json({
      message: "Cart updated",
      cart: carts[userId],
    });
  } catch (error) {
    console.error("Update cart error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Remove item from cart
router.delete("/:productId", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const productId = parseInt(req.params.productId);

    if (!carts[userId]) {
      return res.status(404).json({ message: "Cart not found" });
    }

    carts[userId].items = carts[userId].items.filter(
      (item) => item.productId !== productId,
    );

    res.json({
      message: "Item removed from cart",
      cart: carts[userId],
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Clear cart
router.delete("/", authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    carts[userId] = { items: [] };

    res.json({ message: "Cart cleared" });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
