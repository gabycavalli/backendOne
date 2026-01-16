import express from "express";
import { engine } from "express-handlebars";
import { Server } from "socket.io";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";
import ProductManager from "./productManager.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);
const PORT = 8080;

// Conectar a MongoDB
await connectDB();

// Instancia de ProductManager para WebSockets
const productManager = new ProductManager();

// Configurar Handlebars
app.engine("handlebars", engine({
  helpers: {
    eq: (a, b) => a === b
  }
}));
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// Middleware para parsear JSON y URL-encoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas de vistas
app.use("/", viewsRouter);

// Rutas de API
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// WebSocket - Configuración de eventos
io.on("connection", async (socket) => {
  console.log("Nuevo cliente conectado:", socket.id);

  // Enviar lista de productos al conectarse
  try {
    const products = await productManager.getAllProducts();
    socket.emit("updateProducts", products);
  } catch (error) {
    console.error("Error al enviar productos:", error);
  }

  // Escuchar evento para crear producto
  socket.on("createProduct", async (productData) => {
    try {
      await productManager.addProduct(productData);
      const updatedProducts = await productManager.getAllProducts();
      
      // Emitir a todos los clientes conectados
      io.emit("updateProducts", updatedProducts);
      console.log("Producto creado:", productData.title);
    } catch (error) {
      console.error("Error al crear producto:", error);
      socket.emit("error", { message: "Error al crear el producto" });
    }
  });

  // Escuchar evento para eliminar producto
  socket.on("deleteProduct", async (productId) => {
    try {
      await productManager.deleteProductById(productId);
      const updatedProducts = await productManager.getAllProducts();
      
      // Emitir a todos los clientes conectados
      io.emit("updateProducts", updatedProducts);
      console.log("Producto eliminado:", productId);
    } catch (error) {
      console.error("Error al eliminar producto:", error);
      socket.emit("error", { message: "Error al eliminar el producto" });
    }
  });

  socket.on("disconnect", () => {
    console.log("Cliente desconectado:", socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Servidor iniciado en el puerto ${PORT}`);
  console.log(`📦 Vista Productos: http://localhost:${PORT}/products`);
  console.log(`⚡ Vista Real Time Products: http://localhost:${PORT}/realtimeproducts`);
});
