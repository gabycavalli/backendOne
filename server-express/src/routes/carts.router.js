import { Router } from "express";
import CartManager from "../cartManager.js";

const router = Router();
const cartManager = new CartManager();

// POST / - Crear un nuevo carrito
router.post("/", async (req, res) => {
  try {
    const newCart = await cartManager.createCart();
    res.status(201).json({ 
      status: "success", 
      payload: newCart 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// GET /:cid - Obtener productos de un carrito (con populate)
router.get("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await cartManager.getCartById(cid);
    
    res.status(200).json({ 
      status: "success", 
      payload: cart.products 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// POST /:cid/product/:pid - Agregar producto al carrito
router.post("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const updatedCart = await cartManager.addProductToCart(cid, pid);
    
    res.status(200).json({ 
      status: "success", 
      payload: updatedCart 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// DELETE /:cid/products/:pid - Eliminar producto del carrito
router.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const updatedCart = await cartManager.removeProductFromCart(cid, pid);
    
    res.status(200).json({ 
      status: "success", 
      message: "Producto eliminado del carrito",
      payload: updatedCart 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// PUT /:cid - Actualizar carrito completo con array de productos
router.put("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const { products } = req.body;

    if (!Array.isArray(products)) {
      return res.status(400).json({
        status: "error",
        message: "El body debe contener un array de productos"
      });
    }

    const updatedCart = await cartManager.updateCart(cid, products);
    
    res.status(200).json({ 
      status: "success", 
      message: "Carrito actualizado",
      payload: updatedCart 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// PUT /:cid/products/:pid - Actualizar cantidad de un producto
router.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        status: "error",
        message: "La cantidad debe ser un número mayor a 0"
      });
    }

    const updatedCart = await cartManager.updateProductQuantity(cid, pid, quantity);
    
    res.status(200).json({ 
      status: "success", 
      message: "Cantidad actualizada",
      payload: updatedCart 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// DELETE /:cid - Eliminar todos los productos del carrito
router.delete("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const clearedCart = await cartManager.clearCart(cid);
    
    res.status(200).json({ 
      status: "success", 
      message: "Carrito vaciado",
      payload: clearedCart 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

export default router;
