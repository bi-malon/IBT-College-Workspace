import { IsInt, IsString, Length, Min, Validate } from 'class-validator';
import { IsSantimConstraint } from '../../common/validators/is-santim.constraint';

export class CreateDishDto {
  /** The restaurant whose menu gets this dish. It must already exist, otherwise 422. @example 1 */
  @IsInt()
  @Min(1)
  restaurantId!: number;

  /** 2 to 80 characters. @example "Dulet" */
  @IsString()
  @Length(2, 80)
  name!: string;

  /** Whole santim, 1 to 10,000,000. 22000 is 220.00 ETB. @example 22000 */
  @Validate(IsSantimConstraint)
  priceSantim!: number;
}
