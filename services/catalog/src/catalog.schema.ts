import mongoose from 'mongoose';

// --- Mongoose Schema & Model ---
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
});

export const Product = mongoose.model('Product', productSchema);
