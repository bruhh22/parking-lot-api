import { IsInt, Min, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ExpandParkingDto {
    @ApiProperty({
        description: 'Number of additional parking slots to add',
        example: 3,
        minimum: 1,
    })
    @IsInt({ message: 'Increment slots must be an integer' })
    @Min(1, { message: 'Increment slots must be at least 1' })
    @IsNotEmpty({ message: 'Increment slots is required' })
    increment_slot: number;
}