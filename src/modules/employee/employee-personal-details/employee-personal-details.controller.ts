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
import { EmployeePersonalDetailsService } from './employee-personal-details.service';
import { CreateEmployeePersonalDetailsDto } from './dto/create-employee-personal-details.dto';
import { UpdateEmployeePersonalDetailsDto } from './dto/update-employee-personal-details.dto';
import { QueryEmployeePersonalDetailsDto } from './dto/query-employee-personal-details.dto';

@Controller('employee-personal-details')
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class EmployeePersonalDetailsController {
  constructor(private readonly service: EmployeePersonalDetailsService) {}

  @Post()
  async create(@Body() dto: CreateEmployeePersonalDetailsDto) {
    try {
      return await this.service.create(dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error creating personal details',
      );
    }
  }

  @Get()
  async findAll(@Query() query: QueryEmployeePersonalDetailsDto) {
    try {
      return await this.service.findAll(query);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error fetching personal details',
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
        'Unexpected error fetching personal details',
      );
    }
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeePersonalDetailsDto,
  ) {
    try {
      return await this.service.update(id, dto);
    } catch (err) {
      if (err.getStatus) throw err;
      throw new InternalServerErrorException(
        'Unexpected error updating personal details',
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
        'Unexpected error deleting personal details',
      );
    }
  }
}
