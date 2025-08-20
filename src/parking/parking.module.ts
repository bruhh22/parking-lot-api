import { Module } from '@nestjs/common';
import { ParkingController } from './parking.controller';
import { ParkingService } from './parking.service';

@Module({
    controllers: [ParkingController],
    providers: [ParkingService],
    exports: [ParkingService], // Export service in case other modules need it
})
export class ParkingModule { }
