const express = require("express");
const router = express.Router();
const { authenticate, isAdmin } = require("../middleware/authenticate");
const upload = require("../middleware/multer");
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

router.post("/", authenticate, isAdmin, upload.single("image"), createProduct);
router.get("/", getProducts);
router.get("/:id", getProductById);
router.put("/:id", authenticate, isAdmin, upload.single("image"), updateProduct);
router.delete("/:id", authenticate, isAdmin, deleteProduct);

module.exports = router;