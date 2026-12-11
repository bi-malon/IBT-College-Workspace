export class DishDto {
  /** Assigned by the server. @example 1 */
  id!: number;

  /** The restaurant whose menu this dish is on. @example 1 */
  restaurantId!: number;

  /** @example "Doro Wat" */
  name!: string;

  /** Whole santim. 32000 is 320.00 ETB. @example 32000 */
  priceSantim!: number;
}
