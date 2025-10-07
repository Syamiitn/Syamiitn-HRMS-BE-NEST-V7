import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateEmployeesAddFields1758144013000
  implements MigrationInterface
{
  name = 'UpdateEmployeesAddFields1758144013000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      ADD \`displayName\` varchar(240) NULL,
      ADD \`emergencyContactName\` varchar(160) NULL,
      ADD \`emergencyContactNumber\` varchar(20) NULL,
      ADD \`accessCardNumber\` varchar(80) NULL,
      ADD \`workMode\` ENUM('onsite','hybrid','remote') NOT NULL DEFAULT 'onsite',
      ADD \`shiftPolicy\` varchar(120) NULL,
      ADD \`legalEntityId\` char(36) NULL,
      ADD \`legalEntityName\` varchar(160) NULL,
      ADD \`contractStartDate\` date NULL,
      ADD \`contractEndDate\` date NULL,
      ADD \`contractDurationDays\` int unsigned NULL,
      ADD \`probationPolicy\` varchar(120) NULL,
      ADD \`noticePeriodPolicy\` varchar(120) NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      DROP COLUMN \`noticePeriodPolicy\`,
      DROP COLUMN \`probationPolicy\`,
      DROP COLUMN \`contractDurationDays\`,
      DROP COLUMN \`contractEndDate\`,
      DROP COLUMN \`contractStartDate\`,
      DROP COLUMN \`legalEntityName\`,
      DROP COLUMN \`legalEntityId\`,
      DROP COLUMN \`shiftPolicy\`,
      DROP COLUMN \`workMode\`,
      DROP COLUMN \`accessCardNumber\`,
      DROP COLUMN \`emergencyContactNumber\`,
      DROP COLUMN \`emergencyContactName\`,
      DROP COLUMN \`displayName\`;
    `);
  }
}
