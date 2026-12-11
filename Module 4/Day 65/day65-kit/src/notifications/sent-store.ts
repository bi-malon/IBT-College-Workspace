import { Injectable } from '@nestjs/common';

export interface SentStore {
  /** true = you now own this key and may send; false = already sent (or in flight). */
  tryClaim(key: string): Promise<boolean>;
  /** Give the key back after a failed send so a retry (Day 68's queue) can try again. */
  release(key: string): Promise<void>;
}
export const SENT_STORE = Symbol('SENT_STORE');

// In memory today; Redis / PostgreSQL later — same interface, one provider line.
@Injectable()
export class InMemorySentStore implements SentStore {
  private readonly keys = new Set<string>();
  async tryClaim(key: string) {
    if (this.keys.has(key)) return false;
    this.keys.add(key);
    return true;
  }
  async release(key: string) { this.keys.delete(key); }
}
