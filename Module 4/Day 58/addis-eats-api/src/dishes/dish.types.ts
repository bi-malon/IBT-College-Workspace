export interface Dish {
  readonly id: number;
  restaurantId: number;
  name: string;
  priceSantim: number; // whole santim; divide by 100 only when displaying birr
}
