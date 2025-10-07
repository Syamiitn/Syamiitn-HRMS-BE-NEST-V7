import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'employee_job_details' })
@Unique('UQ_emp_job_employee', ['employeeId'])
@Index('IDX_emp_job_employee', ['employeeId'])
@Index('IDX_emp_job_department', ['departmentId'])
@Index('IDX_emp_job_manager', ['managerId'])
@Index('IDX_emp_job_shift', ['shiftId'])
export class EmployeeJobDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  employeeId: number;

  // New fields
  @Column({ type: 'varchar', length: 80, nullable: true })
  jobType?: string | null; // e.g., Full-Time, Part-Time, Contract, Intern

  @Column({ type: 'int', nullable: true })
  legalEntityId?: number | null; // references organization.id in this app (int)

  @Column({
    type: 'enum',
    enum: ['onsite', 'hybrid', 'remote'],
    nullable: true,
  })
  workMode?: 'onsite' | 'hybrid' | 'remote' | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  workEmail?: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  workPhone?: string | null;

  @Column({ type: 'json', nullable: true })
  workTimings?: Record<string, any> | null; // e.g., { start: '09:00', end: '18:00', tz: 'Asia/Kolkata' }

  @Column({ type: 'text', nullable: true })
  reasonForJobChange?: string | null;

  @Column({ type: 'json', nullable: true })
  otherJobDetails?: Record<string, any> | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  jobTitle?: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  jobLevel?: string | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  jobGrade?: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  band?: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  costCenter?: string | null;

  @Column({ type: 'int', nullable: true })
  departmentId?: number | null;

  @Column({ type: 'int', nullable: true })
  managerId?: number | null;

  @Column({ type: 'int', nullable: true })
  shiftId?: number | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  workLocation?: string | null;

  @Column({ type: 'date', nullable: true })
  effectiveFrom?: string | null;

  @Column({ type: 'date', nullable: true })
  effectiveTo?: string | null;

  @Column({ type: 'date', nullable: true })
  probationEndDate?: string | null;

  @Column({ type: 'date', nullable: true })
  confirmationDate?: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
