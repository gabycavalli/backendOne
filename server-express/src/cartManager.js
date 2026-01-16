import Cart from './models/cart.model.js';
import Product from './models/product.model.js';

class CartManager {
  /**
   * Crea un nuevo carrito vacío
   */
  async createCart() {
    try {
      const cart = new Cart({ products: [] });
      await cart.save();
      return cart;
    } catch (error) {
      throw new Error('Error al crear carrito: ' + error.message);
    }
  }

  /**
   * Obtiene un carrito por ID con productos poblados
   */
  async getCartById(cid) {
    try {
      const cart = await Cart.findById(cid).populate('products.product');
      
      if (!cart) {
        throw new Error('Carrito no encontrado');
      }

      return cart;
    } catch (error) {
      throw new Error('Error al obtener carrito: ' + error.message);
    }
  }

  /**
   * Agrega un producto al carrito o incrementa su cantidad
   */
  async addProductToCart(cid, pid) {
    try {
      // Verificar que el producto existe
      const productExists = await Product.findById(pid);
      if (!productExists) {
        throw new Error('Producto no encontrado');
      }

      const cart = await Cart.findById(cid);
      if (!cart) {
        throw new Error('Carrito no encontrado');
      }

      // Buscar si el producto ya está en el carrito
      const productIndex = cart.products.findIndex(
        item => item.product.toString() === pid
      );

      if (productIndex !== -1) {
        // Si existe, incrementar cantidad
        cart.products[productIndex].quantity += 1;
      } else {
        // Si no existe, agregarlo
        cart.products.push({ product: pid, quantity: 1 });
      }

      await cart.save();
      
      // Retornar carrito con productos poblados
      return await this.getCartById(cid);
    } catch (error) {
      throw new Error('Error al agregar producto al carrito: ' + error.message);
    }
  }

  /**
   * Elimina un producto específico del carrito
   */
  async removeProductFromCart(cid, pid) {
    try {
      const cart = await Cart.findById(cid);
      if (!cart) {
        throw new Error('Carrito no encontrado');
      }

      // Filtrar el producto a eliminar
      cart.products = cart.products.filter(
        item => item.product.toString() !== pid
      );

      await cart.save();
      return await this.getCartById(cid);
    } catch (error) {
      throw new Error('Error al eliminar producto del carrito: ' + error.message);
    }
  }

  /**
   * Actualiza todo el carrito con un nuevo array de productos
   */
  async updateCart(cid, products) {
    try {
      // Validar que todos los productos existen
      for (const item of products) {
        const productExists = await Product.findById(item.product);
        if (!productExists) {
          throw new Error(`Producto ${item.product} no encontrado`);
        }
      }

      const cart = await Cart.findByIdAndUpdate(
        cid,
        { $set: { products } },
        { new: true, runValidators: true }
      );

      if (!cart) {
        throw new Error('Carrito no encontrado');
      }

      return await this.getCartById(cid);
    } catch (error) {
      throw new Error('Error al actualizar carrito: ' + error.message);
    }
  }

  /**
   * Actualiza solo la cantidad de un producto específico
   */
  async updateProductQuantity(cid, pid, quantity) {
    try {
      if (quantity < 1) {
        throw new Error('La cantidad debe ser al menos 1');
      }

      const cart = await Cart.findById(cid);
      if (!cart) {
        throw new Error('Carrito no encontrado');
      }

      const productIndex = cart.products.findIndex(
        item => item.product.toString() === pid
      );

      if (productIndex === -1) {
        throw new Error('Producto no encontrado en el carrito');
      }

      cart.products[productIndex].quantity = quantity;
      await cart.save();

      return await this.getCartById(cid);
    } catch (error) {
      throw new Error('Error al actualizar cantidad: ' + error.message);
    }
  }

  /**
   * Elimina todos los productos del carrito
   */
  async clearCart(cid) {
    try {
      const cart = await Cart.findByIdAndUpdate(
        cid,
        { $set: { products: [] } },
        { new: true }
      );

      if (!cart) {
        throw new Error('Carrito no encontrado');
      }

      return cart;
    } catch (error) {
      throw new Error('Error al limpiar carrito: ' + error.message);
    }
  }
}

export default CartManager;
