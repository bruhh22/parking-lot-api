import { IsString, IsNotEmpty, Matches, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ParkCarDto {
    @ApiProperty({
        description: 'Car registration number in format XX-XX-XX-XXXX',
        example: 'KA-01-AB-2211',
        pattern: '^[A-Z]{2}-\\d{2}-[A-Z]{2}-\\d{4}$',
    })
    @IsString({ message: 'Car registration number must be a string' })
    @IsNotEmpty({ message: 'Car registration number is required' })
    @Matches(/^[A-Z]{2}-\d{2}-[A-Z]{2}-\d{4}$/, {
        message: 'Car registration number must follow the format: XX-XX-XX-XXXX (e.g., KA-01-AB-2211)',
    })
    car_reg_no: string;

    @ApiProperty({
        description: 'Color of the car',
        example: 'white',
        minLength: 2,
        maxLength: 20,
    })
    @IsString({ message: 'Car color must be a string' })
    @IsNotEmpty({ message: 'Car color is required' })
    @Length(2, 20, { message: 'Car color must be between 2 and 20 characters' })
    car_color: string;
}