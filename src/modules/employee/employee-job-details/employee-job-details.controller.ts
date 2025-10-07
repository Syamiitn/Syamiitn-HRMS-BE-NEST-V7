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
import { EmployeeJobDetailsService } from './employee-job-details.service';
import { CreateEmployeeJobDetailsDto } from './dto/create-employee-job-details.dto';
import { UpdateEmployeeJobDetailsDto } from './dto/update-employee-job-details.dto';
import { QueryEmployeeJobDetailsDto } from './dto/query-employee-job-details.dto';

@Controller('employee-job-details')
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class EmployeeJobDetailsController {
  constructor(private readonly service: EmployeeJobDetailsService) {}

  @Post()
  async create(@Body() dto: CreateEmployeeJobDetailsDto) {
    try {
      return await this.service.create(dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error creating job details',
      );
    }
  }

  @Get()
  async findAll(@Query() query: QueryEmployeeJobDetailsDto) {
    try {
      return await this.service.findAll(query);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error fetching job details',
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
        'Unexpected error fetching job details',
      );
    }
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeJobDetailsDto,
  ) {
    try {
      return await this.service.update(id, dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error updating job details',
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
        'Unexpected error deleting job details',
      );
    }
  }
}
