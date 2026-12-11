import { registerDecorator, ValidationOptions } from 'class-validator';

export const TELEBIRR = /^(?:\+251|0)9\d{8}$/;
export const TELEBIRR_MESSAGE =
  'phone must be a TeleBirr number: 09xxxxxxxx or +2519xxxxxxxx';

/** One expression, one message, one file. */
export function IsTeleBirrNumber(options?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isTeleBirrNumber',
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate: (v: unknown) => typeof v === 'string' && TELEBIRR.test(v),
        defaultMessage: () => TELEBIRR_MESSAGE,
      },
    });
  };
}
