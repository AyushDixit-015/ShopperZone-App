
const Product = require("../models/productModel");
const cloudinary = require("../config/cloudinary");

const uploadBufferToCloudinary = (fileBuffer, folder = "shopperzone/products") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

const normalizeSizes = (sizes) => {
  if (!sizes) return undefined;
  if (Array.isArray(sizes)) {
    return sizes.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof sizes === "string") {
    try {
      const parsed = JSON.parse(sizes);
      if (Array.isArray(parsed)) {
        return parsed.map((s) => String(s).trim()).filter(Boolean);
      }
    } catch {
      return sizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return undefined;
};

// ADD NEW PRODUCT
const createProduct = async (req, res) => {
  try {
    const productData = { ...req.body };

    const parsedSizes = normalizeSizes(productData.sizes);
    if (parsedSizes) {
      productData.sizes = parsedSizes;
    }

    if (req.file && req.file.buffer) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer);
      productData.imageUrl = uploaded.secure_url;
      productData.cloudinaryId = uploaded.public_id;
    }

    const newProduct = await Product.create(productData);
    res.status(201).json({ message: "Product added!", product: newProduct });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET ALL PRODUCTS (with optional ?category= filter)
const getProducts = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category.trim() !== "" && req.query.category !== "All") {
      const escaped = req.query.category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.category = new RegExp(`^${escaped}$`, "i");
    }

    const products = await Product.find(filter);
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET A PARTICULAR PRODUCT
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE PRODUCT BY ID
const updateProduct = async (req, res) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Product not found" });
    }

    const updateData = { ...req.body };

    const parsedSizes = normalizeSizes(updateData.sizes);
    if (parsedSizes) {
      updateData.sizes = parsedSizes;
    }

    if (req.file && req.file.buffer) {
      if (existing.cloudinaryId) {
        try {
          await cloudinary.uploader.destroy(existing.cloudinaryId);
        } catch (err) {
          console.error("Failed to delete old Cloudinary image:", err.message);
        }
      }

      const uploaded = await uploadBufferToCloudinary(req.file.buffer);
      updateData.imageUrl = uploaded.secure_url;
      updateData.cloudinaryId = uploaded.public_id;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE PRODUCT BY ID
const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (deleted.cloudinaryId) {
      try {
        await cloudinary.uploader.destroy(deleted.cloudinaryId);
      } catch (err) {
        console.error("Failed to delete Cloudinary image:", err.message);
      }
    }

    res.status(200).json({ message: "Product deleted!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};