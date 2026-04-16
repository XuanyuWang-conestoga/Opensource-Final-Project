const caclulateTotalCartPrice = (items: any) => {
    let totalCartPrice: number = 0;
    items.forEach((item: any, index: number) => {
        totalCartPrice += (item.itemPrice * item.itemQuantity);
    });
    return totalCartPrice;
}

export default {
    caclulateTotalCartPrice
}