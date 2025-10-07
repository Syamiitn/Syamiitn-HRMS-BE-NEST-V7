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
import { EmployeeSalaryDetailsService } from './employee-salary-details.service';
import { CreateEmployeeSalaryDetailsDto } from './dto/create-employee-salary-details.dto';
import { UpdateEmployeeSalaryDetailsDto } from './dto/update-employee-salary-details.dto';
import { QueryEmployeeSalaryDetailsDto } from './dto/query-employee-salary-details.dto';

@Controller('employee-salary-details')
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class EmployeeSalaryDetailsController {
  constructor(private readonly service: EmployeeSalaryDetailsService) {}

  @Post()
  async create(@Body() dto: CreateEmployeeSalaryDetailsDto) {
    try {
      return await this.service.create(dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error creating salary details',
      );
    }
  }

  @Get()
  async findAll(@Query() query: QueryEmployeeSalaryDetailsDto) {
    try {
      return await this.service.findAll(query);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error fetching salary details',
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
        'Unexpected error fetching salary details',
      );
    }
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeSalaryDetailsDto,
  ) {
    try {
      return await this.service.update(id, dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error updating salary details',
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
        'Unexpected error deleting salary details',
      );
    }
  }
}
