import Product from './models/product.model.js';

class ProductManager {
  /**
   * Obtiene productos con paginación, filtrado y ordenamiento
   * @param {Object} options - Opciones de consulta
   * @param {Number} options.limit - Productos por página (default: 10)
   * @param {Number} options.page - Número de página (default: 1)
   * @param {String} options.sort - Ordenamiento por precio: 'asc' o 'desc'
   * @param {Object} options.query - Filtros de búsqueda
   * @returns {Object} Resultado paginado con metadata
   */
  async getProducts(options = {}) {
    try {
      const {
        limit = 10,
        page = 1,
        sort,
        query = {}
      } = options;

      // Construir filtros
      const filter = {};
      
      // Si hay query, puede ser para category o status
      if (query.category) {
        filter.category = query.category;
      }
      if (query.status !== undefined) {
        filter.status = query.status;
      }

      // Configurar ordenamiento
      let sortOption = {};
      if (sort === 'asc') {
        sortOption.price = 1;
      } else if (sort === 'desc') {
        sortOption.price = -1;
      }

      // Ejecutar consulta con paginación
      const skip = (page - 1) * limit;
      const products = await Product.find(filter)
        .sort(sortOption)
        .limit(limit)
        .skip(skip)
        .lean();

      // Contar total de documentos
      const totalDocs = await Product.countDocuments(filter);
      const totalPages = Math.ceil(totalDocs / limit);

      // Construir respuesta con metadata
      return {
        docs: products,
        totalDocs,
        limit,
        totalPages,
        page,
        pagingCounter: skip + 1,
        hasPrevPage: page > 1,
        hasNextPage: page < totalPages,
        prevPage: page > 1 ? page - 1 : null,
        nextPage: page < totalPages ? page + 1 : null
      };
    } catch (error) {
      throw new Error('Error al obtener productos: ' + error.message);
    }
  }

  /**
   * Obtiene un producto por ID
   */
  async getProductById(pid) {
    try {
      const product = await Product.findById(pid);
      if (!product) {
        throw new Error('Producto no encontrado');
      }
      return product;
    } catch (error) {
      throw new Error('Error al obtener producto: ' + error.message);
    }
  }

  /**
   * Agrega un nuevo producto
   */
  async addProduct(productData) {
    try {
      const product = new Product(productData);
      await product.save();
      return product;
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Ya existe un producto con ese código');
      }
      throw new Error('Error al agregar producto: ' + error.message);
    }
  }

  /**
   * Actualiza un producto por ID
   */
  async setProductById(pid, updates) {
    try {
      // Evitar actualizar el ID
      delete updates._id;
      
      const product = await Product.findByIdAndUpdate(
        pid,
        { $set: updates },
        { new: true, runValidators: true }
      );

      if (!product) {
        throw new Error('Producto no encontrado');
      }

      return product;
    } catch (error) {
      throw new Error('Error al actualizar producto: ' + error.message);
    }
  }

  /**
   * Elimina un producto por ID
   */
  async deleteProductById(pid) {
    try {
      const product = await Product.findByIdAndDelete(pid);
      
      if (!product) {
        throw new Error('Producto no encontrado');
      }

      return product;
    } catch (error) {
      throw new Error('Error al eliminar producto: ' + error.message);
    }
  }

  /**
   * Obtiene todos los productos sin paginación (para WebSockets)
   */
  async getAllProducts() {
    try {
      const products = await Product.find().lean();
      return products;
    } catch (error) {
      throw new Error('Error al obtener productos: ' + error.message);
    }
  }
}

export default ProductManager;