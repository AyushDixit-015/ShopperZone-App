const express = require("express");
const router = express.Router();
const { authenticate, isAdmin } = require('../middleware/authenticate');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

router.post("/", authenticate, isAdmin , createProduct);
router.get("/", getProducts);
router.get("/:id", getProductById);
router.put("/:id", authenticate, isAdmin , updateProduct);
router.delete("/:id", authenticate, isAdmin , deleteProduct);

module.exports = router;