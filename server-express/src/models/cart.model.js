import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
  products: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'La cantidad debe ser al menos 1'],
      default: 1
    },
    _id: false // Evitar que MongoDB cree IDs para subdocumentos
  }]
}, {
  timestamps: true,
  versionKey: false
});

const Cart = mongoose.model('Cart', cartSchema);

export default Cart;
