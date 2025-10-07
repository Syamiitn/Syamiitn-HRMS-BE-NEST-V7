import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateEmployeePersonalDetails1758144014000
  implements MigrationInterface
{
  name = 'CreateEmployeePersonalDetails1758144014000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS \`employee_personal_details\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`employeeId\` int NOT NULL,
        \`personalEmail\` varchar(160) NULL,
        \`alternativePhone\` varchar(20) NULL,
        \`maritalStatus\` ENUM('single','married','divorced','widowed','separated','other') NOT NULL DEFAULT 'single',
        \`spouseName\` varchar(160) NULL,
        \`fatherName\` varchar(160) NULL,
        \`motherName\` varchar(160) NULL,
        \`bloodGroup\` ENUM('A+','A-','B+','B-','O+','O-','AB+','AB-') NULL,
        \`nationality\` varchar(80) NULL,
        \`religion\` varchar(80) NULL,
        \`languagesKnown\` json NULL,
        \`hobbies\` text NULL,
        \`disability\` tinyint NOT NULL DEFAULT 0,
        \`disabilityDetails\` text NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`createdAt\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY \`UQ_emp_personal_employee\` (\`employeeId\`),
        KEY \`IDX_emp_personal_employee\` (\`employeeId\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`FK_emp_personal_employee\` FOREIGN KEY (\`employeeId\`) REFERENCES \`employees\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `employee_personal_details`');
  }
}
