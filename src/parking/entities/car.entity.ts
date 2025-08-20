export class Car {
    public readonly parkedAt: Date; // ensure always Date
    constructor(
        public readonly registrationNo: string,
        public readonly color: string,
        parkedAt?: Date
    ) {
        this.parkedAt = parkedAt ?? new Date();
    }

    /**
     * Get a string representation of the car
     */
    toString(): string {
        return `Car(${this.registrationNo}, ${this.color})`;
    }

    /**
     * Check if this car matches a given registration number
     */
    hasRegistrationNo(regNo: string): boolean {
        return this.registrationNo === regNo;
    }

    /**
     * Check if this car has a specific color (case-insensitive)
     */
    hasColor(color: string): boolean {
        return this.color.toLowerCase() === color.toLowerCase();
    }

    /**
     * Get car details as a plain object
     */
    toPlainObject(): { registrationNo: string; color: string; parkedAt: Date } {
        return {
            registrationNo: this.registrationNo,
            color: this.color,
            parkedAt: this.parkedAt,
        };
    }

    /**
     * Calculate parking duration in minutes
     */
    getParkingDuration(): number {
        const now = new Date();
        const durationMs = now.getTime() - this.parkedAt.getTime();
        return Math.floor(durationMs / (1000 * 60)); // Convert to minutes
    }
}