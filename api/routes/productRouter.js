const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/authenticate");
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

router.post("/", authenticate, createProduct);
router.get("/", authenticate, getProducts);
router.get("/:id", getProductById);
router.put("/:id", authenticate, updateProduct);
router.delete("/:id", authenticate, deleteProduct);

module.exports = router;