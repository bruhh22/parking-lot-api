import { Car } from './car.entity';

export class Slot {
    constructor(
        public readonly slotNo: number,
        public car: Car | null = null
    ) { }

    /**
     * Check if the slot is occupied
     */
    isOccupied(): boolean {
        return this.car !== null;
    }

    /**
     * Check if the slot is available
     */
    isAvailable(): boolean {
        return this.car === null;
    }

    /**
     * Park a car in this slot
     */
    parkCar(car: Car): void {
        if (this.isOccupied()) {
            throw new Error(`Slot ${this.slotNo} is already occupied`);
        }
        this.car = car;
    }

    /**
     * Remove car from this slot and return the car
     */
    clearSlot(): Car | null {
        const parkedCar = this.car;
        this.car = null;
        return parkedCar;
    }

    /**
     * Check if this slot contains a car with specific registration number
     */
    hasCarWithRegistration(regNo: string): boolean {
        return this.car?.hasRegistrationNo(regNo) || false;
    }

    /**
     * Check if this slot contains a car with specific color
     */
    hasCarWithColor(color: string): boolean {
        return this.car?.hasColor(color) || false;
    }

    /**
     * Get slot status information
     */
    getStatus(): {
        slotNo: number;
        isOccupied: boolean;
        car?: { registrationNo: string; color: string; parkedAt: Date };
    } {
        const status = {
            slotNo: this.slotNo,
            isOccupied: this.isOccupied(),
        };

        if (this.car) {
            return {
                ...status,
                car: this.car.toPlainObject(),
            };
        }

        return status;
    }

    /**
     * Get a string representation of the slot
     */
    toString(): string {
        if (this.isOccupied()) {
            return `Slot ${this.slotNo}: ${this.car?.toString()}`;
        }
        return `Slot ${this.slotNo}: Empty`;
    }
}