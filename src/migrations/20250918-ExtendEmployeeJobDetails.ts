import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExtendEmployeeJobDetails1758144019000
  implements MigrationInterface
{
  name = 'ExtendEmployeeJobDetails1758144019000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employee_job_details\`
      ADD \`jobType\` varchar(80) NULL,
      ADD \`legalEntityId\` int NULL,
      ADD \`workMode\` ENUM('onsite','hybrid','remote') NULL,
      ADD \`workEmail\` varchar(160) NULL,
      ADD \`workPhone\` varchar(20) NULL,
      ADD \`workTimings\` json NULL,
      ADD \`reasonForJobChange\` text NULL,
      ADD \`otherJobDetails\` json NULL,
      ADD \`shiftId\` int NULL
    `);
    await queryRunner.query(
      'ALTER TABLE `employee_job_details` ADD KEY `IDX_emp_job_shift` (`shiftId`)',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employee_job_details\`
      DROP COLUMN \`otherJobDetails\`,
      DROP COLUMN \`reasonForJobChange\`,
      DROP COLUMN \`workTimings\`,
      DROP COLUMN \`workPhone\`,
      DROP COLUMN \`workEmail\`,
      DROP COLUMN \`workMode\`,
      DROP COLUMN \`legalEntityId\`,
      DROP COLUMN \`jobType\`
    `);
  }
}
