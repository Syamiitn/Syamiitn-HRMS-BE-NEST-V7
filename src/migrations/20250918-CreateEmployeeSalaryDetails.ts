import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateEmployeeSalaryDetails1758144016000
  implements MigrationInterface
{
  name = 'CreateEmployeeSalaryDetails1758144016000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`employee_salary_details\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`employeeId\` int NOT NULL,
        \`payFrequency\` ENUM('monthly','biweekly','weekly','annual') NOT NULL DEFAULT 'monthly',
        \`currency\` varchar(3) NOT NULL DEFAULT 'INR',
        \`basicPay\` decimal(12,2) NOT NULL DEFAULT 0.00,
        \`hra\` decimal(12,2) NOT NULL DEFAULT 0.00,
        \`allowances\` decimal(12,2) NOT NULL DEFAULT 0.00,
        \`deductions\` decimal(12,2) NOT NULL DEFAULT 0.00,
        \`variablePayPercent\` decimal(5,2) NOT NULL DEFAULT 0.00,
        \`grossMonthly\` decimal(12,2) NOT NULL DEFAULT 0.00,
        \`netMonthly\` decimal(12,2) NOT NULL DEFAULT 0.00,
        \`annualCtc\` decimal(14,2) NOT NULL DEFAULT 0.00,
        \`effectiveFrom\` date NULL,
        \`effectiveTo\` date NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`createdAt\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY \`UQ_emp_salary_employee\` (\`employeeId\`),
        KEY \`IDX_emp_salary_employee\` (\`employeeId\`),
        KEY \`IDX_emp_salary_currency\` (\`currency\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_emp_salary_employee\` FOREIGN KEY (\`employeeId\`) REFERENCES \`employees\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `employee_salary_details`');
  }
}
