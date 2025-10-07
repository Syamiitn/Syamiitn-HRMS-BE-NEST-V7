import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  InternalServerErrorException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { QueryEmployeeDto } from './dto/query-employee.dto';
import { CreateEmployeeWithDetailsDto } from './dto/create-employee-with-details.dto';

@Controller('employees')
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class EmployeeController {
  constructor(private readonly service: EmployeeService) {}

  // Create employee along with personal, job and salary details in a single transaction
  @Post('with-details')
  async createEmployeeWithDetails(@Body() dto: CreateEmployeeWithDetailsDto) {
    try {
      console.log('Creating employee with details:', dto);
      return await this.service.createEmployeeWithDetails(dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error creating employee with details',
      );
    }
  }

  // Recompute onboarding status for an employee
  @Post(':id/onboarding-status/refresh')
  async refreshOnboardingStatus(@Param('id', ParseIntPipe) id: number) {
    try {
      return await this.service.updateOnboardingStatus(id);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error refreshing onboarding status',
      );
    }
  }

  // Check sequence number availability or get next suggested sequence when isCustom=false
  @Get('availability')
  async availability(
    @Query('isCustom') isCustom?: string,
    @Query('sequenceNumber') sequenceNumber?: string,
  ) {
    try {
      return await this.service.checkSequenceAvailability({
        isCustom,
        sequenceNumber,
      });
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error checking availability',
      );
    }
  }
  @Post()
  async create(@Body() dto: CreateEmployeeDto) {
    try {
      return await this.service.create(dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error creating employee',
      );
    }
  }

  @Get()
  async findAll() {
    try {
      console.log('Fetching all employees');
      return await this.service.findAll();
    } catch (err) {
      console.log('Error fetching all employees:', err);
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error fetching employees',
      );
    }
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    try {
      return await this.service.findOne(id);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error fetching employee',
      );
    }
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeDto,
  ) {
    try {
      return await this.service.update(id, dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error updating employee',
      );
    }
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    try {
      await this.service.remove(id);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error deleting employee',
      );
    }
  }
}
