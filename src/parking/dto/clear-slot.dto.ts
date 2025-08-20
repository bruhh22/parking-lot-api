import { IsInt, IsString, IsOptional, Min, Matches, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ClearSlotDto {
    @ApiProperty({
        description: 'Slot number to free (optional if car_registration_no is provided)',
        example: 1,
        minimum: 1,
        required: false,
    })
    @IsOptional()
    @IsInt({ message: 'Slot number must be an integer' })
    @Min(1, { message: 'Slot number must be at least 1' })
    @Transform(({ value }) => (value ? parseInt(value, 10) : value))
    slot_number?: number;

    @ApiProperty({
        description: 'Car registration number to find and free (optional if slot_number is provided)',
        example: 'KA-01-AB-2211',
        pattern: '^[A-Z]{2}-\\d{2}-[A-Z]{2}-\\d{4}$',
        required: false,
    })
    @IsOptional()
    @IsString({ message: 'Car registration number must be a string' })
    @Matches(/^[A-Z]{2}-\d{2}-[A-Z]{2}-\d{4}$/, {
        message: 'Car registration number must follow the format: XX-XX-XX-XXXX (e.g., KA-01-AB-2211)',
    })
    car_registration_no?: string;

    // Custom validation to ensure at least one field is provided
    @ValidateIf((obj: ClearSlotDto) => !obj.slot_number && !obj.car_registration_no)
    @IsString({ message: 'Either slot_number or car_registration_no must be provided' })
    _validation?: string = undefined;
}