import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsCustomToEmployees1760240200000 implements MigrationInterface {
  name = 'AddIsCustomToEmployees1760240200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      ADD \`isCustom\` tinyint(1) NOT NULL DEFAULT 1 AFTER \`exitDate\`;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      DROP COLUMN \`isCustom\`;
    `);
  }
}
