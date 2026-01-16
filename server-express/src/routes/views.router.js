import { Router } from "express";
import ProductManager from "../productManager.js";
import CartManager from "../cartManager.js";

const router = Router();
const productManager = new ProductManager();
const cartManager = new CartManager();

// Ruta principal - redirige a productos
router.get("/", (req, res) => {
  res.redirect("/products");
});

// Ruta para la vista de productos con paginación
router.get("/products", async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;

    // Parsear filtros
    const filters = {};
    if (query) {
      const [key, value] = query.split(':');
      if (key && value) {
        if (key === 'status') {
          filters[key] = value === 'true';
        } else {
          filters[key] = value;
        }
      }
    }

    const options = {
      limit: parseInt(limit),
      page: parseInt(page),
      sort,
      query: filters
    };

    const result = await productManager.getProducts(options);

    // Construir URLs para paginación
    const buildUrl = (pageNum) => {
      const params = new URLSearchParams();
      params.set('page', pageNum);
      if (limit) params.set('limit', limit);
      if (sort) params.set('sort', sort);
      if (query) params.set('query', query);
      return `/products?${params.toString()}`;
    };

    res.render("products", {
      title: "Productos",
      products: result.docs,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      totalPages: result.totalPages,
      prevLink: result.hasPrevPage ? buildUrl(result.prevPage) : null,
      nextLink: result.hasNextPage ? buildUrl(result.nextPage) : null,
      sort,
      query
    });
  } catch (error) {
    res.status(500).send("Error al cargar productos: " + error.message);
  }
});

// Ruta para ver detalle de un producto
router.get("/products/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await productManager.getProductById(pid);

    res.render("productDetail", {
      title: product.title,
      product
    });
  } catch (error) {
    res.status(404).send("Producto no encontrado: " + error.message);
  }
});

// Ruta para ver un carrito específico
router.get("/carts/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await cartManager.getCartById(cid);

    // Calcular total del carrito
    let total = 0;
    const productsWithSubtotal = cart.products.map(item => {
      const subtotal = item.product.price * item.quantity;
      total += subtotal;
      return {
        ...item.toObject(),
        subtotal
      };
    });

    res.render("cart", {
      title: "Carrito de Compras",
      cartId: cid,
      products: productsWithSubtotal,
      total,
      hasProducts: cart.products.length > 0
    });
  } catch (error) {
    res.status(404).send("Carrito no encontrado: " + error.message);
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
