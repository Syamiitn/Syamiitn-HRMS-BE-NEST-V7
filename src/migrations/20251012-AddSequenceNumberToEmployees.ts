import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSequenceNumberToEmployees1760240000000
  implements MigrationInterface
{
  name = 'AddSequenceNumberToEmployees1760240000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      ADD \`sequenceNumber\` varchar(40) NULL AFTER \`employeeCode\`,
      ADD UNIQUE INDEX \`UQ_employee_sequenceNumber\` (\`sequenceNumber\`);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      DROP INDEX \`UQ_employee_sequenceNumber\`,
      DROP COLUMN \`sequenceNumber\`;
    `);
  }
}
