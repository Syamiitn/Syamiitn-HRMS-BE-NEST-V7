import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateEmployeeJobDetails1758144015000
  implements MigrationInterface
{
  name = 'CreateEmployeeJobDetails1758144015000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`employee_job_details\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`employeeId\` int NOT NULL,
        \`jobTitle\` varchar(160) NULL,
        \`jobLevel\` varchar(80) NULL,
        \`jobGrade\` varchar(40) NULL,
        \`band\` varchar(80) NULL,
        \`costCenter\` varchar(80) NULL,
        \`departmentId\` int NULL,
        \`managerId\` int NULL,
        \`workLocation\` varchar(160) NULL,
        \`effectiveFrom\` date NULL,
        \`effectiveTo\` date NULL,
        \`probationEndDate\` date NULL,
        \`confirmationDate\` date NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`createdAt\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY \`UQ_emp_job_employee\` (\`employeeId\`),
        KEY \`IDX_emp_job_employee\` (\`employeeId\`),
        KEY \`IDX_emp_job_department\` (\`departmentId\`),
        KEY \`IDX_emp_job_manager\` (\`managerId\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_emp_job_employee\` FOREIGN KEY (\`employeeId\`) REFERENCES \`employees\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `employee_job_details`');
  }
}
