import { Router } from "express";
import ProductManager from "../productManager.js";

const router = Router();
const productManager = new ProductManager("./server-express/src/products.json");

// Ruta para la vista Home (estática)
router.get("/", async (req, res) => {
  try {
    const products = await productManager.getProducts();
    res.render("home", {
      title: "Home - Lista de Productos",
      products: products
    });
  } catch (error) {
    res.status(500).send("Error al cargar los productos: " + error.message);
  }
});

// Ruta para la vista Real Time Products (con WebSockets)
router.get("/realtimeproducts", async (req, res) => {
  try {
    res.render("realTimeProducts", {
      title: "Real Time Products - Gestión en Tiempo Real"
    });
  } catch (error) {
    res.status(500).send("Error al cargar la vista: " + error.message);
  }
});

export default router;
