import cartQueries from "./mongodb/queries/cart";
import cartController from '../controllers/cart';

export const addItems = (dependencies: any) => async (items: any) => {
  const { mongoDbClient } = dependencies; // All infrastructure dependencies can be destructured from this
  const mongoDbCart = mongoDbClient.Cart;

  // Get the total price of the cart
  const totalCartPrice: number = cartController.caclulateTotalCartPrice(items);
  // Add items in the cart to the database
  const addedItemsToDb = await cartQueries.addItemsToCart(mongoDbCart, items);
  // Count number of items added
  const numberOfItemsAdded = addedItemsToDb.items.length;

  const result = {
    totalCartPrice: totalCartPrice,
    itemsAddedToCart: numberOfItemsAdded,
  }

  return result;
}