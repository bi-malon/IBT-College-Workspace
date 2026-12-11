import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

/** Cross-field rule: attached to scheduledFor, reads isScheduled via args.object. */
@ValidatorConstraint({ name: 'scheduledNeedsTime', async: false })
export class ScheduledNeedsTime implements ValidatorConstraintInterface {
  validate(scheduledFor: unknown, args: ValidationArguments): boolean {
    const dto = args.object as { isScheduled?: boolean };
    if (!dto.isScheduled) return true; // the rule does not apply
    return scheduledFor instanceof Date && scheduledFor > new Date();
  }

  defaultMessage(): string {
    return 'scheduledFor must be a valid date-time in the future when isScheduled is true';
  }
}
