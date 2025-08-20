import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { Car } from './entities/car.entity';
import { Slot } from './entities/slot.entity';
import { CreateParkingDto } from './dto/create-parking.dto';
import { ExpandParkingDto } from './dto/expand-parking.dto';
import { ParkCarDto } from './dto/park-car.dto';
import { ClearSlotDto } from './dto/clear-slot.dto';

@Injectable()
export class ParkingService {
    private totalSlots = 0;
    private isInitialized = false;

    // Core data structures for O(1) operations
    private slots: Map<number, Slot> = new Map();
    private availableSlots: number[] = []; // Min-heap for nearest available slot

    // Index structures for fast lookups
    private regNoToSlotMap: Map<string, number> = new Map();
    private colorToSlotsMap: Map<string, Set<number>> = new Map();

    /**
     * Initialize parking lot with given size
     * Time Complexity: O(n) where n is the size
     */
    public initializeParkingLot(createParkingDto: CreateParkingDto): { total_slot: number } {
        if (this.isInitialized) {
            throw new HttpException(
                'Parking lot is already initialized. Use PATCH /parking_lot to expand.',
                HttpStatus.BAD_REQUEST
            );
        }

        const { no_of_slot } = createParkingDto;

        if (no_of_slot <= 0) {
            throw new HttpException(
                'Number of slots must be greater than 0',
                HttpStatus.BAD_REQUEST
            );
        }

        this.totalSlots = no_of_slot;
        this.isInitialized = true;

        // Initialize all slots as available
        for (let i = 1; i <= no_of_slot; i++) {
            this.slots.set(i, new Slot(i));
            this.availableSlots.push(i);
        }

        return { total_slot: this.totalSlots };
    }

    /**
     * Expand parking lot by adding more slots
     * Time Complexity: O(k) where k is the increment count
     */
    public expandParkingLot(expandParkingDto: ExpandParkingDto): { total_slot: number } {
        this.ensureParkingLotInitialized();

        const { increment_slot } = expandParkingDto;

        if (increment_slot <= 0) {
            throw new HttpException(
                'Increment slots must be greater than 0',
                HttpStatus.BAD_REQUEST
            );
        }

        const previousTotal = this.totalSlots;
        this.totalSlots += increment_slot;

        // Add new slots sequentially after existing ones
        for (let i = previousTotal + 1; i <= this.totalSlots; i++) {
            this.slots.set(i, new Slot(i));
            this.insertAvailableSlot(i);
        }

        return { total_slot: this.totalSlots };
    }

    /**
     * Allocate nearest available parking slot to a car
     * Time Complexity: O(log n) for heap operations
     */
    public allocateSlot(parkCarDto: ParkCarDto): { allocated_slot_number: number } {
        this.ensureParkingLotInitialized();

        const { car_reg_no, car_color } = parkCarDto;

        // Validate input
        if (!car_reg_no || !car_color) {
            throw new HttpException(
                'Car registration number and color are required',
                HttpStatus.BAD_REQUEST
            );
        }

        // Check if car is already parked
        if (this.regNoToSlotMap.has(car_reg_no.toUpperCase())) {
            throw new HttpException(
                `Car with registration number ${car_reg_no} is already parked`,
                HttpStatus.CONFLICT
            );
        }

        // Check if parking lot is full
        if (this.availableSlots.length === 0) {
            throw new HttpException(
                'Parking lot is full',
                HttpStatus.CONFLICT
            );
        }

        // Get nearest available slot (minimum slot number)
        const nearestSlot = this.extractMinAvailableSlot();
        const car = new Car(car_reg_no, car_color);
        const slot = this.slots.get(nearestSlot)!;

        // Assign car to slot
        slot.parkCar(car);

        // Update indexes
        this.regNoToSlotMap.set(car.registrationNo, nearestSlot);
        this.addToColorIndex(car.color, nearestSlot);

        return { allocated_slot_number: nearestSlot };
    }

    /**
     * Free a parking slot by slot number or registration number
     * Time Complexity: O(log n) for heap operations
     */
    public freeSlot(clearSlotDto: ClearSlotDto): { freed_slot_number: number } {
        this.ensureParkingLotInitialized();

        let slotNumber: number;

        if (clearSlotDto.slot_number) {
            slotNumber = clearSlotDto.slot_number;

            if (!this.slots.has(slotNumber)) {
                throw new HttpException(
                    `Invalid slot number: ${slotNumber}`,
                    HttpStatus.BAD_REQUEST
                );
            }

            const slot = this.slots.get(slotNumber)!;
            if (slot.isAvailable()) {
                throw new HttpException(
                    `Slot ${slotNumber} is already free`,
                    HttpStatus.BAD_REQUEST
                );
            }
        } else if (clearSlotDto.car_registration_no) {
            const regNo = clearSlotDto.car_registration_no.toUpperCase();
            slotNumber = this.regNoToSlotMap.get(regNo)!;

            if (slotNumber === undefined) {
                throw new HttpException(
                    `Car with registration number ${clearSlotDto.car_registration_no} not found`,
                    HttpStatus.NOT_FOUND
                );
            }

            if (!slotNumber) {
                throw new HttpException(
                    `Car with registration number ${clearSlotDto.car_registration_no} not found`,
                    HttpStatus.NOT_FOUND
                );
            }
        } else {
            throw new HttpException(
                'Either slot_number or car_registration_no is required',
                HttpStatus.BAD_REQUEST
            );
        }

        // Free the slot
        const slot = this.slots.get(slotNumber)!;
        const car = slot.clearSlot()!;

        // Update indexes
        this.regNoToSlotMap.delete(car.registrationNo);
        this.removeFromColorIndex(car.color, slotNumber);

        // Add slot back to available slots
        this.insertAvailableSlot(slotNumber);

        return { freed_slot_number: slotNumber };
    }

    /**
     * Get all occupied slots status
     * Time Complexity: O(n) where n is total slots
     */
    public getStatus(): Array<{ slot_no: number; registration_no: string; color: string }> {
        this.ensureParkingLotInitialized();

        const occupiedSlots: Array<{ slot_no: number; registration_no: string; color: string }> = [];

        for (const [slotNo, slot] of this.slots) {
            if (slot.isOccupied()) {
                occupiedSlots.push({
                    slot_no: slotNo,
                    registration_no: slot.car!.registrationNo,
                    color: slot.car!.color
                });
            }
        }

        // Sort by slot number for consistent output
        return occupiedSlots.sort((a, b) => a.slot_no - b.slot_no);
    }

    /**
     * Get all registration numbers of cars with specific color
     * Time Complexity: O(k) where k is number of cars with that color
     */
    public getRegistrationsByColor(color: string): string[] {
        this.ensureParkingLotInitialized();

        const normalizedColor = color.toLowerCase().trim();
        const slotNumbers = this.colorToSlotsMap.get(normalizedColor);

        if (!slotNumbers || slotNumbers.size === 0) {
            return [];
        }

        const registrationNumbers: string[] = [];
        for (const slotNo of slotNumbers) {
            const slot = this.slots.get(slotNo)!;
            if (slot.isOccupied()) {
                registrationNumbers.push(slot.car!.registrationNo);
            }
        }

        return registrationNumbers.sort();
    }

    /**
     * Get all slot numbers where cars of specific color are parked
     * Time Complexity: O(k) where k is number of cars with that color
     */
    public getSlotsByColor(color: string): string[] {
        this.ensureParkingLotInitialized();

        const normalizedColor = color.toLowerCase().trim();
        const slotNumbers = this.colorToSlotsMap.get(normalizedColor);

        if (!slotNumbers || slotNumbers.size === 0) {
            return [];
        }

        return Array.from(slotNumbers)
            .sort((a, b) => a - b)
            .map(slot => slot.toString());
    }

    /**
     * Get slot number for a specific registration number
     * Time Complexity: O(1)
     */
    public getSlotByRegistration(regNo: string): { slot_number: number } | null {
        this.ensureParkingLotInitialized();

        const normalizedRegNo = regNo.toUpperCase().trim();
        const slotNumber = this.regNoToSlotMap.get(normalizedRegNo);

        return slotNumber ? { slot_number: slotNumber } : null;
    }

    // Helper methods

    private ensureParkingLotInitialized(): void {
        if (!this.isInitialized) {
            throw new HttpException(
                'Parking lot is not initialized. Please call POST /parking_lot first.',
                HttpStatus.PRECONDITION_FAILED
            );
        }
    }

    /**
     * Extract minimum available slot (nearest to entry)
     * Time Complexity: O(log n) due to heap maintenance
     */
    private extractMinAvailableSlot(): number {
        if (this.availableSlots.length === 0) {
            throw new HttpException('No available slots', HttpStatus.CONFLICT);
        }

        // For simplicity, we'll use array and sort. For production, use proper min-heap
        this.availableSlots.sort((a, b) => a - b);
        return this.availableSlots.shift()!;
    }

    /**
     * Insert slot back to available slots maintaining order
     * Time Complexity: O(log n) for maintaining sorted order
     */
    private insertAvailableSlot(slotNumber: number): void {
        // Insert in sorted position to maintain order
        let left = 0;
        let right = this.availableSlots.length;

        while (left < right) {
            const mid = Math.floor((left + right) / 2);
            if (this.availableSlots[mid] < slotNumber) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }

        this.availableSlots.splice(left, 0, slotNumber);
    }

    private addToColorIndex(color: string, slotNumber: number): void {
        if (!this.colorToSlotsMap.has(color)) {
            this.colorToSlotsMap.set(color, new Set());
        }
        this.colorToSlotsMap.get(color)!.add(slotNumber);
    }

    private removeFromColorIndex(color: string, slotNumber: number): void {
        const slots = this.colorToSlotsMap.get(color);
        if (slots) {
            slots.delete(slotNumber);
            if (slots.size === 0) {
                this.colorToSlotsMap.delete(color);
            }
        }
    }
}
