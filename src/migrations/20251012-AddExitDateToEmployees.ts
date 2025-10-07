import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExitDateToEmployees1760240100000 implements MigrationInterface {
  name = 'AddExitDateToEmployees1760240100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      ADD \`exitDate\` date NULL AFTER \`hireDate\`;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      DROP COLUMN \`exitDate\`;
    `);
  }
}
