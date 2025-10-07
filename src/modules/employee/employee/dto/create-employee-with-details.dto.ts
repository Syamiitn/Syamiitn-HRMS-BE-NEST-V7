import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmptyObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { OmitType } from '@nestjs/mapped-types';
import { CreateEmployeeDto } from './create-employee.dto';
import { CreateEmployeePersonalDetailsDto } from '../../employee-personal-details/dto/create-employee-personal-details.dto';
import { CreateEmployeeJobDetailsDto } from '../../employee-job-details/dto/create-employee-job-details.dto';
import { CreateEmployeeSalaryDetailsDto } from '../../employee-salary-details/dto/create-employee-salary-details.dto';

class PersonalDetailsWithoutEmployeeIdDto extends OmitType(CreateEmployeePersonalDetailsDto, ['employeeId'] as const) {}

class JobDetailsWithoutEmployeeIdDto extends OmitType(CreateEmployeeJobDetailsDto, ['employeeId'] as const) {}

class SalaryDetailsWithoutEmployeeIdDto extends OmitType(CreateEmployeeSalaryDetailsDto, ['employeeId'] as const) {}

// DTO for composite creation via service
export class CreateEmployeeWithDetailsDto extends CreateEmployeeDto {
  @IsOptional()
  @IsDateString()
  joiningDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  sequenceNumber?: string;

  @ValidateNested()
  @Type(() => PersonalDetailsWithoutEmployeeIdDto)
  @IsNotEmptyObject()
  personalDetails: PersonalDetailsWithoutEmployeeIdDto;

  @ValidateNested()
  @IsOptional()
  @Type(() => JobDetailsWithoutEmployeeIdDto)
  jobDetails?: JobDetailsWithoutEmployeeIdDto;

  @ValidateNested()
  @IsOptional()
  @Type(() => SalaryDetailsWithoutEmployeeIdDto)
  salaryDetails?: SalaryDetailsWithoutEmployeeIdDto;
}
