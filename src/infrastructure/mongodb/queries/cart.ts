import mongoose from 'mongoose';

const addItemsToCart = async (mongoDbCart: any, items: any) =>
{
  const result = await new mongoDbCart({
    _id: new mongoose.Types.ObjectId(),
    items: [...items],
  }).save();
  return result.toObject();
}

export default  {
  addItemsToCart,
}