import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  IsObject,
} from 'class-validator';

export class CreateEmployeeJobDetailsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  employeeId: number;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  jobTitle?: string;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  jobLevel?: string;

  @IsString()
  @IsOptional()
  @MaxLength(40)
  jobGrade?: string;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  band?: string;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  costCenter?: string;

  // New fields
  @IsString()
  @IsOptional()
  @MaxLength(80)
  jobType?: string; // e.g., Full-Time

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  legalEntityId?: number;

  @IsEnum(['onsite', 'hybrid', 'remote'] as const)
  @IsOptional()
  workMode?: 'onsite' | 'hybrid' | 'remote';

  @IsString()
  @IsOptional()
  @MaxLength(160)
  @Matches(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)
  workEmail?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  @Matches(/^[+0-9()\-\s]*$/)
  workPhone?: string;

  @IsObject()
  @IsOptional()
  workTimings?: Record<string, any>;

  @IsString()
  @IsOptional()
  reasonForJobChange?: string;

  @IsObject()
  @IsOptional()
  otherJobDetails?: Record<string, any>;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  shiftId?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  departmentId?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  managerId?: number;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  workLocation?: string;

  @IsDateString()
  @IsOptional()
  effectiveFrom?: string;

  @IsDateString()
  @IsOptional()
  effectiveTo?: string;

  @IsDateString()
  @IsOptional()
  probationEndDate?: string;

  @IsDateString()
  @IsOptional()
  confirmationDate?: string;

  @IsOptional()
  isActive?: boolean;
}
