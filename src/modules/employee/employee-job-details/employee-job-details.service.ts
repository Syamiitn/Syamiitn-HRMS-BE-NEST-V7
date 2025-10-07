import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from '../employee/entities/employee.entity';
import { EmployeeJobDetails } from './entities/employee-job-details.entity';
import { CreateEmployeeJobDetailsDto } from './dto/create-employee-job-details.dto';
import { UpdateEmployeeJobDetailsDto } from './dto/update-employee-job-details.dto';
import { QueryEmployeeJobDetailsDto } from './dto/query-employee-job-details.dto';

@Injectable()
export class EmployeeJobDetailsService {
  constructor(
    @InjectRepository(EmployeeJobDetails)
    private readonly repo: Repository<EmployeeJobDetails>,
    @InjectRepository(Employee) private readonly empRepo: Repository<Employee>,
  ) {}

  private toDate(value?: string | Date | null): Date | null {
    if (!value) return null;
    return value instanceof Date ? value : new Date(value);
  }

  private async ensureEmployeeExists(id: number) {
    const emp = await this.empRepo.findOne({ where: { id } });
    if (!emp) throw new BadRequestException('employeeId does not exist');
    return emp;
  }

  private validateRanges(
    dto: {
      effectiveFrom?: string;
      effectiveTo?: string;
      probationEndDate?: string;
      confirmationDate?: string;
    },
    hireDate?: string,
  ) {
    const from = this.toDate(dto.effectiveFrom);
    const to = this.toDate(dto.effectiveTo);
    if (from && to && to < from)
      throw new BadRequestException(
        'effectiveTo cannot be before effectiveFrom',
      );
    const prob = this.toDate(dto.probationEndDate);
    const conf = this.toDate(dto.confirmationDate);
    if (hireDate) {
      const hire = this.toDate(hireDate)!;
      if (prob && prob < hire)
        throw new BadRequestException(
          'probationEndDate cannot be before hireDate',
        );
      if (conf && conf < hire)
        throw new BadRequestException(
          'confirmationDate cannot be before hireDate',
        );
    }
    if (prob && conf && conf < prob) {
      // not strictly required but typical
    }
  }

  private validateContacts(dto: { workEmail?: string; workPhone?: string }) {
    const phonePattern = /^[+0-9()\-\s]*$/;
    const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (dto.workPhone && !phonePattern.test(dto.workPhone))
      throw new BadRequestException('Invalid workPhone');
    if (dto.workEmail && !emailPattern.test(dto.workEmail))
      throw new BadRequestException('Invalid workEmail');
  }

  async create(dto: CreateEmployeeJobDetailsDto): Promise<EmployeeJobDetails> {
    try {
      const emp = await this.ensureEmployeeExists(dto.employeeId);
      const exists = await this.repo.findOne({
        where: { employeeId: dto.employeeId },
      });
      if (exists)
        throw new ConflictException(
          'Job details already exist for this employee',
        );
      this.validateRanges(dto as any, emp.hireDate);
      this.validateContacts(dto as any);
      const entity = this.repo.create(dto as any);
      const saved = (await this.repo.save(entity as any)) as EmployeeJobDetails;
      return saved;
    } catch (err: any) {
      if (
        err instanceof BadRequestException ||
        err instanceof ConflictException
      )
        throw err;
      throw new InternalServerErrorException('Failed to create job details');
    }
  }

  async findAll(
    query: QueryEmployeeJobDetailsDto,
  ): Promise<EmployeeJobDetails[]> {
    try {
      const base: any = {};
      if (query.employeeId) base.employeeId = query.employeeId;
      if (query.departmentId) base.departmentId = query.departmentId;
      const orderBy = query.sortBy ?? 'createdAt';
      const orderDir: 'ASC' | 'DESC' = (query.sortOrder ?? 'DESC') as any;
      const options: any = { where: base, order: { [orderBy]: orderDir } };
      if (query.page && query.limit) {
        options.skip = (query.page - 1) * query.limit;
        options.take = query.limit;
      }
      return await this.repo.find(options);
    } catch {
      throw new InternalServerErrorException('Failed to fetch job details');
    }
  }

  async findOne(id: number): Promise<EmployeeJobDetails> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Job details not found');
    return entity;
  }

  async update(
    id: number,
    dto: UpdateEmployeeJobDetailsDto,
  ): Promise<EmployeeJobDetails> {
    try {
      const current = await this.repo.findOne({ where: { id } });
      if (!current) throw new NotFoundException('Job details not found');
      const emp = await this.ensureEmployeeExists(
        dto.employeeId ?? current.employeeId,
      );
      this.validateRanges(dto as any, emp.hireDate);
      this.validateContacts(dto as any);
      const updated = await this.repo.preload({ id, ...(dto as any) });
      if (!updated) throw new NotFoundException('Job details not found');
      return await this.repo.save(updated);
    } catch (err: any) {
      if (
        err instanceof BadRequestException ||
        err instanceof NotFoundException ||
        err instanceof ConflictException
      )
        throw err;
      throw new InternalServerErrorException('Failed to update job details');
    }
  }

  async remove(id: number): Promise<void> {
    const result = await this.repo.delete(id);
    if (!result.affected) throw new NotFoundException('Job details not found');
  }
}
