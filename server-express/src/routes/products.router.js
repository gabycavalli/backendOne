import { Router } from "express";
import ProductManager from "../productManager.js";

const router = Router();
const productManager = new ProductManager("./server-express/src/products.json");

router.get("/", async (req, res) => {
  try {
    const limit = req.query.limit;
    const products = await productManager.getProducts();

    if (limit) {
      return res.status(200).json({ status: "success", payload: products.slice(0, limit) });
    }

    res.status(200).json({ status: "success", payload: products });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

router.get("/:pid", async (req, res) => {
  try {
    const pid = req.params.pid;
    const products = await productManager.getProducts();
    const product = products.find(p => p.id === pid);

    if (!product) return res.status(404).json({ status: "error", message: "Producto no encontrado" });

    res.status(200).json({ status: "success", payload: product });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const newProduct = req.body;

    // Validaciones básicas
    if (!newProduct.title || !newProduct.description || !newProduct.code || !newProduct.price || !newProduct.stock || !newProduct.category) {
      return res.status(400).json({ status: "error", message: "Todos los campos son obligatorios excepto thumbnails" });
    }

    const addedProduct = await productManager.addProduct(newProduct);
    res.status(201).json({ status: "success", payload: addedProduct });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

router.put("/:pid", async (req, res) => {
  try {
    const pid = req.params.pid;
    const updates = req.body;

    // Asegurar que no se actualice el ID
    delete updates.id;

    const updatedProducts = await productManager.setProductById(pid, updates);
    res.status(200).json({ status: "success", message: "Producto actualizado", payload: updatedProducts });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

router.delete("/:pid", async (req, res) => {
  try {
    const pid = req.params.pid;
    const remainingProducts = await productManager.deleteProductById(pid);
    res.status(200).json({ status: "success", message: "Producto eliminado", payload: remainingProducts });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

export default router;
