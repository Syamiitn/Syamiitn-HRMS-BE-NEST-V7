import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExtendEmployeePersonalDetails1758144018000
  implements MigrationInterface
{
  name = 'ExtendEmployeePersonalDetails1758144018000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employee_personal_details\`
      ADD \`firstName\` varchar(120) NULL,
      ADD \`lastName\` varchar(120) NULL,
      ADD \`middleName\` varchar(120) NULL,
      ADD \`displayName\` varchar(240) NULL,
      ADD \`phoneNumber\` varchar(20) NULL,
      ADD \`dateOfBirth\` date NULL,
      ADD \`gender\` ENUM('male','female','other','prefer_not_to_say') NULL,
      ADD \`currentAddress\` json NULL,
      ADD \`permanentAddress\` json NULL,
      ADD \`emergencyContactName\` varchar(160) NULL,
      ADD \`emergencyContactNumber\` varchar(20) NULL,
      ADD \`additionalInfo\` json NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employee_personal_details\`
      DROP COLUMN \`additionalInfo\`,
      DROP COLUMN \`emergencyContactNumber\`,
      DROP COLUMN \`emergencyContactName\`,
      DROP COLUMN \`permanentAddress\`,
      DROP COLUMN \`currentAddress\`,
      DROP COLUMN \`gender\`,
      DROP COLUMN \`dateOfBirth\`,
      DROP COLUMN \`phoneNumber\`,
      DROP COLUMN \`displayName\`,
      DROP COLUMN \`middleName\`,
      DROP COLUMN \`lastName\`,
      DROP COLUMN \`firstName\`
    `);
  }
}
