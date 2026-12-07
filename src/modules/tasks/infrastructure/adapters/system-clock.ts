import { formatIsoDateInTimeZone } from "@/shared/date/iso-date";
import type { Clock } from "../../application/interfaces/ports";

export class SystemClock implements Clock {
  private readonly timeZone: string;

  constructor(timeZone: string) {
    this.timeZone = timeZone;
  }

  now(): Date {
    return new Date();
  }

  today(): string {
    return formatIsoDateInTimeZone(this.now(), this.timeZone);
  }
}
