import { Router } from "express";
import ProductManager from "../productManager.js";

const router = Router();
const productManager = new ProductManager();

// GET / - Obtener productos con paginación, filtros y ordenamiento
router.get("/", async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;

    // Parsear el query para filtros
    const filters = {};
    if (query) {
      // Formato esperado: "category:electronics" o "status:true"
      const [key, value] = query.split(':');
      if (key && value) {
        if (key === 'status') {
          filters[key] = value === 'true';
        } else {
          filters[key] = value;
        }
      }
    }

    // Opciones de consulta
    const options = {
      limit: parseInt(limit),
      page: parseInt(page),
      sort,
      query: filters
    };

    const result = await productManager.getProducts(options);

    // Construir links de paginación
    const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}`;
    const queryParams = new URLSearchParams();
    
    if (limit) queryParams.set('limit', limit);
    if (sort) queryParams.set('sort', sort);
    if (query) queryParams.set('query', query);

    const prevLink = result.hasPrevPage 
      ? `${baseUrl}?${queryParams.toString()}&page=${result.prevPage}`
      : null;
    
    const nextLink = result.hasNextPage
      ? `${baseUrl}?${queryParams.toString()}&page=${result.nextPage}`
      : null;

    // Respuesta formateada según especificaciones
    res.status(200).json({
      status: "success",
      payload: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink,
      nextLink
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// GET /:pid - Obtener un producto por ID
router.get("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await productManager.getProductById(pid);

    res.status(200).json({ 
      status: "success", 
      payload: product 
    });
  } catch (error) {
    res.status(404).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// POST / - Crear un nuevo producto
router.post("/", async (req, res) => {
  try {
    const newProduct = req.body;

    // Validaciones básicas
    const requiredFields = ['title', 'description', 'code', 'price', 'stock', 'category'];
    const missingFields = requiredFields.filter(field => !newProduct[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        status: "error", 
        message: `Campos obligatorios faltantes: ${missingFields.join(', ')}` 
      });
    }

    const product = await productManager.addProduct(newProduct);
    res.status(201).json({ 
      status: "success", 
      payload: product 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// PUT /:pid - Actualizar un producto
router.put("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const updates = req.body;

    const product = await productManager.setProductById(pid, updates);
    res.status(200).json({ 
      status: "success", 
      message: "Producto actualizado", 
      payload: product 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

// DELETE /:pid - Eliminar un producto
router.delete("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await productManager.deleteProductById(pid);
    
    res.status(200).json({ 
      status: "success", 
      message: "Producto eliminado", 
      payload: product 
    });
  } catch (error) {
    res.status(500).json({ 
      status: "error", 
      message: error.message 
    });
  }
});

export default router;
