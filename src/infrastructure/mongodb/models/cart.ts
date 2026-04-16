// Require Mongoose
import mongoose from 'mongoose';

// Define a schema
const Schema = mongoose.Schema;

const CartModelSchema = new Schema({
  items: [
    {
      itemName: {type: String, required: true},
      itemQuantity: {type: Number, required: true},
      itemPrice: {type: Number, required: true},
    }
  ],
  createdAt: {type: Date, default: Date.now}
});

// Compile model from schema
export const Cart = mongoose.model("CartModel", CartModelSchema);

