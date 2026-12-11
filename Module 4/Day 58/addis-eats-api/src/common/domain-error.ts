/**
 * Errors the business rules raise. They know nothing about HTTP: the same
 * service can be called from a controller, a WebSocket gateway or a background
 * job. Translating them into a status code is the filter's job.
 */
export type DomainErrorKind = 'not_found' | 'conflict' | 'invalid_reference';

export abstract class DomainError extends Error {
  abstract readonly kind: DomainErrorKind;
}

export class RestaurantNotFoundError extends DomainError {
  readonly kind = 'not_found';
  constructor(id: number) {
    super(`Restaurant ${id} not found`);
  }
}

export class DishNotFoundError extends DomainError {
  readonly kind = 'not_found';
  constructor(id: number) {
    super(`Dish ${id} not found`);
  }
}

export class DuplicateRestaurantNameError extends DomainError {
  readonly kind = 'conflict';
  constructor(name: string) {
    super(`A restaurant named "${name}" already exists`);
  }
}

/** The request was well formed but points at a restaurant that does not exist. */
export class UnknownRestaurantReferenceError extends DomainError {
  readonly kind = 'invalid_reference';
  constructor(restaurantId: number) {
    super(
      `restaurantId ${restaurantId} does not refer to an existing restaurant`,
    );
  }
}

export class OrderNotFoundError extends DomainError {
  readonly kind = 'not_found';
  constructor(id: number) {
    super(`Order ${id} not found`);
  }
}

export class InvalidTransitionError extends DomainError {
  readonly kind = 'conflict';
  constructor(from: string, to: string) {
    super(`An order that is ${from} cannot become ${to}`);
  }
}

export class RestaurantClosedError extends DomainError {
  readonly kind = 'conflict';
  constructor(id: number) {
    super(`Restaurant ${id} is closed and is not taking orders`);
  }
}

export class DishNotOnMenuError extends DomainError {
  readonly kind = 'invalid_reference';
  constructor(restaurantId: number) {
    super(
      `One or more dishes are not on the menu of restaurant ${restaurantId}`,
    );
  }
}
