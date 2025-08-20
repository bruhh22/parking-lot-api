import { IsInt, Min, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateParkingDto {
    @ApiProperty({
        description: 'Number of parking slots to initialize',
        example: 6,
        minimum: 1,
    })
    @IsInt({ message: 'Number of slots must be an integer' })
    @Min(1, { message: 'Number of slots must be at least 1' })
    @IsNotEmpty({ message: 'Number of slots is required' })
    no_of_slot: number;
}