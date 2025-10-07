import { Repository } from 'typeorm';
import { Employee } from '../entities/employee.entity';
import { BadRequestException } from '@nestjs/common';

export function isDuplicateError(err: any): boolean {
  return err?.code === 'ER_DUP_ENTRY' || err?.code === '23505';
}

export function toDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

export function validateDates(hireDateStr: string, dobStr?: string) {
  const hireDate = this.toDate(hireDateStr);
  if (!hireDate || isNaN(hireDate.getTime()))
    throw new BadRequestException('Invalid hireDate');
  const today = new Date();
  const todayYMD = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  if (hireDate > todayYMD)
    throw new BadRequestException('hireDate cannot be in the future');
  if (dobStr) {
    const dob = this.toDate(dobStr);
    if (!dob || isNaN(dob.getTime()))
      throw new BadRequestException('Invalid dateOfBirth');
    if (dob > hireDate)
      throw new BadRequestException('dateOfBirth cannot be after hireDate');
  }
}

export function validateContractRange(startStr?: string, endStr?: string) {
  if (!startStr && !endStr) return;
  const start = this.toDate(startStr);
  const end = this.toDate(endStr);
  if (startStr && (!start || isNaN(start.getTime())))
    throw new BadRequestException('Invalid contractStartDate');
  if (endStr && (!end || isNaN(end.getTime())))
    throw new BadRequestException('Invalid contractEndDate');
  if (start && end && end < start)
    throw new BadRequestException(
      'contractEndDate cannot be before contractStartDate',
    );
}

export function inclusiveDays(start: Date, end: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const s = Date.UTC(
    start.getUTCFullYear(),
    start.getUTCMonth(),
    start.getUTCDate(),
  );
  const e = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  return Math.floor((e - s) / msPerDay) + 1;
}

export function toBool(v: any): boolean | undefined {
  if (v === undefined || v === null) return undefined;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string')
    return ['true', '1', 'yes', 'on'].includes(v.toLowerCase());
  return undefined;
}

export function pad(n: number, width = 5): string {
  const s = String(n);
  return s.length >= width ? s : '0'.repeat(width - s.length) + s;
}

export async function isValueTaken(
  repo: Repository<Employee>,
  field: 'sequenceNumber' | 'employeeCode',
  value?: string | null,
): Promise<boolean> {
  if (!value) return false;
  const where: any = {};
  where[field] = value;
  const found = await repo.findOne({ where });
  return !!found;
}

export function getSequenceConfig() {
  const prefix = process.env.EMP_SEQUENCE_PREFIX ?? 'EMP-';
  const padWidth = Number(process.env.EMP_SEQUENCE_PAD ?? 5) || 5;
  return { prefix, padWidth };
}

export async function suggestNextFromDb(
  repo: Repository<Employee>,
  field: 'sequenceNumber' | 'employeeCode',
  prefix: string,
  padWidth = 5,
): Promise<any> {
  // Use MAX numeric suffix for values that match the prefix
  const qb = repo.createQueryBuilder('e');
  const startPos = prefix.length + 1; // 1-based index in MySQL SUBSTRING
  const raw = await qb
    .select(`MAX(CAST(SUBSTRING(e.${field}, ${startPos}) AS UNSIGNED))`, 'max')
    .where(`e.${field} LIKE :p`, { p: `${prefix}%` })
    .getRawOne<{ max?: string }>();
  let n = (raw?.max ? parseInt(raw.max, 10) : 0) + 1;
  for (let i = 0; i < 10000; i++, n++) {
    const candidate = `${prefix}${pad(n, padWidth)}`;
    if (!(await isValueTaken(repo, field, candidate))) return candidate;
  }
  return `${prefix}${Date.now()}`;
}
