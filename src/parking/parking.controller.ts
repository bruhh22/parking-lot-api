import {
    Controller,
    Post,
    Patch,
    Get,
    Body,
    Param,
    HttpCode,
    HttpStatus
} from '@nestjs/common';
import { ParkingService } from './parking.service';
import { CreateParkingDto } from './dto/create-parking.dto';
import { ExpandParkingDto } from './dto/expand-parking.dto';
import { ParkCarDto } from './dto/park-car.dto';
import { ClearSlotDto } from './dto/clear-slot.dto';

@Controller()
export class ParkingController {
    constructor(private readonly parkingService: ParkingService) { }

    /**
     * Initialize parking lot
     * POST /parking_lot
     */
    @Post('parking_lot')
    @HttpCode(HttpStatus.CREATED)
    createParkingLot(@Body() createParkingDto: CreateParkingDto) {
        return this.parkingService.initializeParkingLot(createParkingDto);
    }

    /**
     * Expand parking lot
     * PATCH /parking_lot
     */
    @Patch('parking_lot')
    @HttpCode(HttpStatus.OK)
    expandParkingLot(@Body() expandParkingDto: ExpandParkingDto) {
        return this.parkingService.expandParkingLot(expandParkingDto);
    }

    /**
     * Park a car
     * POST /park
     */
    @Post('park')
    @HttpCode(HttpStatus.CREATED)
    parkCar(@Body() parkCarDto: ParkCarDto) {
        return this.parkingService.allocateSlot(parkCarDto);
    }

    /**
     * Clear a parking slot
     * POST /clear
     */
    @Post('clear')
    @HttpCode(HttpStatus.OK)
    clearSlot(@Body() clearSlotDto: ClearSlotDto) {
        return this.parkingService.freeSlot(clearSlotDto);
    }

    /**
     * Get parking lot status
     * GET /status
     */
    @Get('status')
    @HttpCode(HttpStatus.OK)
    getStatus() {
        return this.parkingService.getStatus();
    }

    /**
     * Get registration numbers by color
     * GET /registration_numbers/:color
     */
    @Get('registration_numbers/:color')
    @HttpCode(HttpStatus.OK)
    getRegistrationsByColor(@Param('color') color: string): string[] {
        return this.parkingService.getRegistrationsByColor(color);
    }

    /**
     * Get slot numbers by color
     * GET /slot_numbers/:color
     */
    @Get('slot_numbers/:color')
    @HttpCode(HttpStatus.OK)
    getSlotsByColor(@Param('color') color: string): string[] {
        return this.parkingService.getSlotsByColor(color);
    }

    /**
     * Additional endpoint: Get slot by registration number
     * GET /slot/:registration
     */
    @Get('slot/:registration')
    @HttpCode(HttpStatus.OK)
    getSlotByRegistration(@Param('registration') registration: string) {
        const result = this.parkingService.getSlotByRegistration(registration);
        if (!result) {
            return { message: `Car with registration ${registration} not found` };
        }
        return result;
    }
}
