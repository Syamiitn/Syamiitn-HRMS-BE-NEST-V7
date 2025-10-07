import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Like, Repository } from 'typeorm';
import {
  toBool as utilToBool,
  isValueTaken,
  suggestNextFromDb as utilSuggestNextFromDb,
  getSequenceConfig as utilGetSeqConfig,
  validateDates,
  isDuplicateError,
  toDate,
} from './utils/employee.util';
import {
  Employee,
  EmployeeStatus,
  OnboardingStatus,
} from './entities/employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { QueryEmployeeDto } from './dto/query-employee.dto';
import { EmployeePersonalDetails } from '../employee-personal-details/entities/employee-personal-details.entity';
import { EmployeeJobDetails } from '../employee-job-details/entities/employee-job-details.entity';
import {
  EmployeeSalaryDetails,
  PayFrequency,
} from '../employee-salary-details/entities/employee-salary-details.entity';
import { CreateEmployeeWithDetailsDto } from './dto/create-employee-with-details.dto';

const normalizeOptionalString = (value: any): string | undefined => {
  if (value === undefined || value === null) return undefined;
  const trimmed = String(value).trim();
  return trimmed.length ? trimmed : undefined;
};

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee)
    private readonly repo: Repository<Employee>,
    @InjectRepository(EmployeeJobDetails)
    private readonly jobDetailsRepo: Repository<EmployeeJobDetails>,
    @InjectRepository(EmployeeSalaryDetails)
    private readonly salaryDetailsRepo: Repository<EmployeeSalaryDetails>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  // Check availability and optionally suggest next codes for onboarding
  async checkAvailability(params: {
    isCustom?: boolean | string;
    sequenceNumber?: string;
    employeeCode?: string;
  }): Promise<{
    isCustom: boolean;
    sequenceNumber: { requested?: string; available: boolean; next?: string };
    employeeCode: { requested?: string; available: boolean; next?: string };
  }> {
    const isCustom = utilToBool(params.isCustom) ?? false;
    const requestedSeq = params.sequenceNumber?.trim();
    const requestedCode = params.employeeCode?.trim();

    const seqTaken = await isValueTaken(
      this.repo,
      'sequenceNumber',
      requestedSeq,
    );
    const codeTaken = await isValueTaken(
      this.repo,
      'employeeCode',
      requestedCode,
    );

    let nextSeq: string | undefined;
    let nextCode: string | undefined;
    if (!isCustom) {
      nextSeq = await utilSuggestNextFromDb(
        this.repo,
        'sequenceNumber',
        'EMP-',
      );
      nextCode = await utilSuggestNextFromDb(this.repo, 'employeeCode', 'E-');
    }

    return {
      isCustom,
      sequenceNumber: {
        requested: requestedSeq,
        available: requestedSeq ? !seqTaken : true,
        next: nextSeq,
      },
      employeeCode: {
        requested: requestedCode,
        available: requestedCode ? !codeTaken : true,
        next: nextCode,
      },
    };
  }

  // Focused API: sequence availability and/or next sequence number
  async checkSequenceAvailability(params: {
    isCustom?: boolean | string;
    sequenceNumber?: string;
  }): Promise<{
    isCustom: boolean;
    requested?: string;
    available?: boolean;
    next?: string;
  }> {
    const isCustom = utilToBool(params.isCustom) ?? false;
    const requested = params.sequenceNumber?.trim();
    if (isCustom) {
      // If custom, only verify availability of the provided sequence number
      const taken = await await isValueTaken(
        this.repo,
        'sequenceNumber',
        requested,
      );
      return { isCustom, requested, available: requested ? !taken : true };
    }
    // If not custom, compute next from DB
    const { prefix } = await utilGetSeqConfig();
    const next = await utilSuggestNextFromDb(
      this.repo,
      'sequenceNumber',
      prefix,
    );
    return { isCustom, next };
  }

  private async ensureUniqueFields(
    dto: { sequenceNumber?: string; employeeCode?: string },
    excludeId?: number,
  ) {
    const sequenceNumber = normalizeOptionalString(dto.sequenceNumber);
    if (sequenceNumber) {
      const existing = await this.repo.findOne({ where: { sequenceNumber } });
      if (existing && existing.id !== excludeId) {
        throw new ConflictException('Sequence number already exists');
      }
    }
    const employeeCode = normalizeOptionalString(dto.employeeCode);
    if (employeeCode) {
      const existing = await this.repo.findOne({ where: { employeeCode } });
      if (existing && existing.id !== excludeId) {
        throw new ConflictException('Employee code already exists');
      }
    }
  }

  async create(dto: CreateEmployeeDto): Promise<Employee> {
    try {
      const hireDate = (dto as any).joiningDate ?? (dto as any).hireDate;
      if (hireDate) validateDates(hireDate);
      const isCustom = (await utilToBool((dto as any).isCustom)) ?? false;
      let sequenceNumber = normalizeOptionalString((dto as any).sequenceNumber);
      const employeeCode = normalizeOptionalString((dto as any).employeeCode);
      if (!employeeCode) {
        throw new BadRequestException('Employee code is required');
      }
      if (!isCustom) {
        const { prefix } = await utilGetSeqConfig();
        sequenceNumber = await utilSuggestNextFromDb(
          this.repo,
          'sequenceNumber',
          prefix,
        );
      } else if (sequenceNumber) {
        await this.ensureUniqueFields({ sequenceNumber });
      }
      await this.ensureUniqueFields({ employeeCode });
      const entity = this.repo.create({
        employeeCode,
        sequenceNumber,
        hireDate: hireDate ?? new Date().toISOString().slice(0, 10),
        exitDate: (dto as any).exitDate ?? null,
        isCustom: (dto as any).isCustom ?? false,
        isActive: (dto as any).isActive ?? true,
        onboardingStatus: OnboardingStatus.PENDING,
        legalEntityId: (dto as any).legalEntityId ?? null,
        bussinessUnitId: (dto as any).bussinessUnitId ?? null,
      } as any);
      const saved = (await this.repo.save(entity as any)) as Employee;
      return saved;
    } catch (err: any) {
      if (
        err instanceof BadRequestException ||
        err instanceof ConflictException
      )
        throw err;
      if (isDuplicateError(err))
        throw new ConflictException('Duplicate employee detected');
      throw new InternalServerErrorException('Failed to create employee');
    }
  }

  async findAll(): Promise<any[]> {
    try {
      console.log('EmployeeService: Fetching all employees from DB');
      return await this.repo.find();
    } catch (err) {
      console.log('EmployeeService: Error fetching all employees:', err);
      throw new InternalServerErrorException('Failed to fetch employees');
    }
  }

  async findOne(id: number): Promise<Employee> {
    try {
      const entity = await this.repo.findOne({ where: { id } });
      if (!entity) throw new NotFoundException('Employee not found');
      return entity;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to fetch employee');
    }
  }

  async update(id: number, dto: UpdateEmployeeDto): Promise<Employee> {
    try {
      const current = await this.repo.findOne({ where: { id } });
      if (!current) throw new NotFoundException('Employee not found');
      const hireDate = (dto as any).hireDate ?? current.hireDate;
      if (hireDate) validateDates(hireDate);
      const sequenceNumber = normalizeOptionalString(
        (dto as any).sequenceNumber,
      );
      const employeeCode = normalizeOptionalString((dto as any).employeeCode);
      if (sequenceNumber || employeeCode) {
        await this.ensureUniqueFields({ sequenceNumber, employeeCode }, id);
      }
      const updated = await this.repo.preload({
        id,
        sequenceNumber: sequenceNumber ?? current.sequenceNumber,
        employeeCode: employeeCode ?? current.employeeCode,
        hireDate,
        exitDate: (dto as any).exitDate ?? current.exitDate,
        isCustom: (dto as any).isCustom ?? current.isCustom,
        isActive: (dto as any).isActive ?? current.isActive,
        legalEntityId: (dto as any).legalEntityId ?? current.legalEntityId,
        bussinessUnitId:
          (dto as any).bussinessUnitId ?? current.bussinessUnitId,
      } as any);
      if (!updated) throw new NotFoundException('Employee not found');
      return await this.repo.save(updated);
    } catch (err: any) {
      if (
        err instanceof BadRequestException ||
        err instanceof NotFoundException ||
        err instanceof ConflictException
      )
        throw err;
      if (isDuplicateError(err))
        throw new ConflictException('Duplicate employee detected');
      throw new InternalServerErrorException('Failed to update employee');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const result = await this.repo.delete(id);
      if (!result.affected) throw new NotFoundException('Employee not found');
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to delete employee');
    }
  }

  // Create employee along with personal, job and salary details in a single transaction
  async createEmployeeWithDetails(
    dto: CreateEmployeeWithDetailsDto,
  ): Promise<{ employeeId: number }> {
    return await this.dataSource.transaction(async (manager) => {
      // Map joiningDate to hireDate if provided
      const hireDate = (dto as any).joiningDate ?? dto.hireDate;
      // this.validateDates(hireDate, dto.dateOfBirth);
      // this.validateContractRange(dto.contractStartDate, dto.contractEndDate);

      // Determine sequence number based on isCustom flag
      const isCustom = (await utilToBool((dto as any).isCustom)) ?? false;
      let sequenceNumber = normalizeOptionalString((dto as any).sequenceNumber);
      const employeeCode = normalizeOptionalString(dto.employeeCode);
      if (!isCustom) {
        const { prefix } = await utilGetSeqConfig();
        sequenceNumber = await utilSuggestNextFromDb(
          this.repo,
          'sequenceNumber',
          prefix,
        );
      } else if (sequenceNumber) {
        const existingSeq = await manager
          .getRepository(Employee)
          .findOne({ where: { sequenceNumber } });
        if (existingSeq)
          throw new ConflictException('Sequence number already exists');
      }
      if (employeeCode) {
        const existingCode = await manager
          .getRepository(Employee)
          .findOne({ where: { employeeCode } });
        if (existingCode)
          throw new ConflictException('Employee code already exists');
      }

      // Compute displayName and contractDurationDays
      // const displayName = dto.displayName ?? [dto.firstName, dto.middleName, dto.lastName].filter(Boolean).join(' ');
      // let contractDurationDays = dto.contractDurationDays;
      // if (dto.contractStartDate && dto.contractEndDate) {
      //   const s = this.toDate(dto.contractStartDate)!;
      //   const e = this.toDate(dto.contractEndDate)!;
      //   contractDurationDays = this.inclusiveDays(s, e);
      // }

      // Compute onboarding status based on presence of nested details
      let onboardingStatus: OnboardingStatus = OnboardingStatus.PENDING;
      if (dto.jobDetails || dto.salaryDetails)
        onboardingStatus = OnboardingStatus.PARTIAL;
      if (dto.jobDetails && dto.salaryDetails)
        onboardingStatus = OnboardingStatus.COMPLETED;

      const employee = manager.create(Employee, {
        ...dto,
        hireDate,
        employeeCode: employeeCode ?? dto.employeeCode,
        sequenceNumber,
        status: dto.status ?? EmployeeStatus.ACTIVE,
        onboardingStatus,
      } as any);
      await manager.save(employee);

      // Personal details
      if (dto.personalDetails) {
        const pd = dto.personalDetails;
        if (pd.disability && !pd.disabilityDetails) {
          throw new BadRequestException(
            'disabilityDetails required when disability is true',
          );
        }
        const languagesKnown = Array.isArray(pd.languagesKnown)
          ? Array.from(
              new Set(
                pd.languagesKnown.map((s) => String(s).trim()).filter(Boolean),
              ),
            )
          : undefined;
        const personal = manager.create(EmployeePersonalDetails, {
          ...pd,
          languagesKnown,
          employeeId: employee.id,
        } as any);
        await manager.save(personal);
      }

      // Job details
      if (dto.jobDetails) {
        const jd = dto.jobDetails;
        const from = toDate(jd.effectiveFrom);
        const to = toDate(jd.effectiveTo);
        if (from && to && to < from)
          throw new BadRequestException(
            'Job effectiveTo cannot be before effectiveFrom',
          );
        if (jd.probationEndDate) {
          const p = toDate(jd.probationEndDate)!;
          const h = toDate(hireDate)!;
          if (p < h)
            throw new BadRequestException(
              'probationEndDate cannot be before hireDate',
            );
        }
        if (jd.confirmationDate) {
          const c = toDate(jd.confirmationDate)!;
          const h = toDate(hireDate)!;
          if (c < h)
            throw new BadRequestException(
              'confirmationDate cannot be before hireDate',
            );
        }
        const job = manager.create(EmployeeJobDetails, {
          ...jd,
          employeeId: employee.id,
        } as any);
        await manager.save(job);
      }

      // Salary details
      if (dto.salaryDetails) {
        const sd = dto.salaryDetails;
        const freq = sd.payFrequency ?? PayFrequency.MONTHLY;
        const hra = sd.hra ?? 0;
        const allowances = sd.allowances ?? 0;
        const deductions = sd.deductions ?? 0;
        const varPct = sd.variablePayPercent ?? 0;
        const hourly = sd.hourlyRate ?? 0;
        const stdHrs = sd.standardHoursPerWeek ?? 0;
        const monthlyFromHourly =
          hourly > 0 && stdHrs > 0 ? hourly * stdHrs * 4.333 : 0;
        const bonusMonthly = (sd.bonusAnnual ?? 0) / 12;
        const otherEarnings = sd.otherEarnings ?? 0;
        const otherDeductions = sd.otherDeductions ?? 0;
        const taxPct = sd.taxWithholdingPercent ?? 0;
        const fix2 = (n: number) =>
          Math.max(0, Math.round(n * 100) / 100).toFixed(2);
        const base = sd.basicPay + monthlyFromHourly;
        const variable = base * (varPct / 100);
        const grossMonthlyNum =
          base + hra + allowances + variable + bonusMonthly + otherEarnings;
        const netMonthlyNum = Math.max(
          0,
          grossMonthlyNum -
            deductions -
            otherDeductions -
            grossMonthlyNum * (taxPct / 100),
        );
        const comp = {
          grossMonthly: fix2(grossMonthlyNum),
          netMonthly: fix2(netMonthlyNum),
          annualCtc: fix2(grossMonthlyNum * 12),
        };
        const salary = manager.create(EmployeeSalaryDetails, {
          employeeId: employee.id,
          payFrequency: freq,
          currency: sd.currency ?? 'INR',
          basicPay: fix2(sd.basicPay),
          hra: fix2(hra),
          allowances: fix2(allowances),
          deductions: fix2(deductions),
          variablePayPercent: fix2(varPct),
          hourlyRate: fix2(hourly),
          standardHoursPerWeek: fix2(stdHrs),
          overtimeRatePercent: fix2(sd.overtimeRatePercent ?? 0),
          bonusAnnual: fix2(sd.bonusAnnual ?? 0),
          otherEarnings: fix2(otherEarnings),
          otherDeductions: fix2(otherDeductions),
          taxWithholdingPercent: fix2(taxPct),
          paymentMethod: sd.paymentMethod ?? null,
          bankAccountId: sd.bankAccountId ?? null,
          grossMonthly: comp.grossMonthly,
          netMonthly: comp.netMonthly,
          annualCtc: comp.annualCtc,
          effectiveFrom: sd.effectiveFrom ?? null,
          effectiveTo: sd.effectiveTo ?? null,
          isActive: sd.isActive ?? true,
        } as any);
        await manager.save(salary);
      }

      return { employeeId: employee.id };
    });
  }

  // Update onboarding status based on presence of job and salary details
  async updateOnboardingStatus(
    employeeId: number,
  ): Promise<{ employeeId: number; onboardingStatus: OnboardingStatus }> {
    try {
      // Ensure employee exists
      const emp = await this.repo.findOne({ where: { id: employeeId } });
      if (!emp) throw new NotFoundException('Employee not found');

      const [job, salary] = await Promise.all([
        this.jobDetailsRepo.findOne({ where: { employeeId } }),
        this.salaryDetailsRepo.findOne({ where: { employeeId } }),
      ]);

      let status: OnboardingStatus = OnboardingStatus.PENDING;
      if (job || salary) status = OnboardingStatus.PARTIAL;
      if (job && salary) status = OnboardingStatus.COMPLETED;

      await this.repo.update(employeeId, { onboardingStatus: status });
      return { employeeId, onboardingStatus: status };
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException(
        'Failed to update onboarding status',
      );
    }
  }
}
