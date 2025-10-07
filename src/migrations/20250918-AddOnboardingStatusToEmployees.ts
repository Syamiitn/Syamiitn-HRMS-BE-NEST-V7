import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOnboardingStatusToEmployees1758144017000
  implements MigrationInterface
{
  name = 'AddOnboardingStatusToEmployees1758144017000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`employees\`
      ADD \`onboardingStatus\` ENUM('PENDING','PARTIAL','COMPLETED') NOT NULL DEFAULT 'PENDING'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `employees` DROP COLUMN `onboardingStatus`',
    );
  }
}
