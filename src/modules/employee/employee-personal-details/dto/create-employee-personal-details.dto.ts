import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import {
  BloodGroup,
  MaritalStatus,
  GenderPD,
} from '../entities/employee-personal-details.entity';

export class CreateEmployeePersonalDetailsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  employeeId: number;

  @IsEmail()
  @IsOptional()
  @MaxLength(160)
  personalEmail?: string;

  // Identity fields
  @IsString()
  @IsOptional()
  @MaxLength(120)
  firstName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(120)
  lastName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(120)
  middleName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(240)
  displayName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  @Matches(/^[+0-9()\-\s]*$/)
  phoneNumber?: string;

  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @IsEnum(GenderPD)
  @IsOptional()
  gender?: GenderPD;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  @Matches(/^[+0-9()\-\s]*$/)
  alternativePhone?: string;

  @IsEnum(MaritalStatus)
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  spouseName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  fatherName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  motherName?: string;

  @IsEnum(BloodGroup)
  @IsOptional()
  bloodGroup?: BloodGroup;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  nationality?: string;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  religion?: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(50)
  @IsOptional()
  languagesKnown?: string[];

  @IsString()
  @IsOptional()
  hobbies?: string;

  @IsObject()
  @IsOptional()
  currentAddress?: Record<string, any>;

  @IsObject()
  @IsOptional()
  permanentAddress?: Record<string, any>;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  emergencyContactName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  @Matches(/^[+0-9()\-\s]*$/)
  emergencyContactNumber?: string;

  @IsBoolean()
  @IsOptional()
  disability?: boolean;

  @IsString()
  @IsOptional()
  disabilityDetails?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsObject()
  @IsOptional()
  additionalInfo?: Record<string, any>;
}
