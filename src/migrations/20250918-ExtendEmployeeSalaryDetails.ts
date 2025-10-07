import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExtendEmployeeSalaryDetails1758144020000
  implements MigrationInterface
{
  name = 'ExtendEmployeeSalaryDetails1758144020000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employee_salary_details\`
      ADD \`hourlyRate\` decimal(12,2) NOT NULL DEFAULT 0.00,
      ADD \`standardHoursPerWeek\` decimal(6,2) NOT NULL DEFAULT 0.00,
      ADD \`overtimeRatePercent\` decimal(5,2) NOT NULL DEFAULT 0.00,
      ADD \`bonusAnnual\` decimal(12,2) NOT NULL DEFAULT 0.00,
      ADD \`otherEarnings\` decimal(12,2) NOT NULL DEFAULT 0.00,
      ADD \`otherDeductions\` decimal(12,2) NOT NULL DEFAULT 0.00,
      ADD \`taxWithholdingPercent\` decimal(5,2) NOT NULL DEFAULT 0.00,
      ADD \`paymentMethod\` ENUM('bank_transfer','cash','cheque','other') NULL,
      ADD \`bankAccountId\` int NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employee_salary_details\`
      DROP COLUMN \`bankAccountId\`,
      DROP COLUMN \`paymentMethod\`,
      DROP COLUMN \`taxWithholdingPercent\`,
      DROP COLUMN \`otherDeductions\`,
      DROP COLUMN \`otherEarnings\`,
      DROP COLUMN \`bonusAnnual\`,
      DROP COLUMN \`overtimeRatePercent\`,
      DROP COLUMN \`standardHoursPerWeek\`,
      DROP COLUMN \`hourlyRate\`
    `);
  }
}
