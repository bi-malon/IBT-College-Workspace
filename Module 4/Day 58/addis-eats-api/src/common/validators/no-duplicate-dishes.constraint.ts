import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

/** My own cross-field rule: the same dish may not appear on two lines. */
@ValidatorConstraint({ name: 'noDuplicateDishes', async: false })
export class NoDuplicateDishes implements ValidatorConstraintInterface {
  validate(lines: unknown): boolean {
    if (!Array.isArray(lines)) return true; // other decorators report that
    const ids = (lines as { dishId?: unknown }[]).map((l) => l?.dishId);
    return new Set(ids).size === ids.length;
  }

  defaultMessage(): string {
    return 'lines must not list the same dishId twice: raise the quantity instead';
  }
}
