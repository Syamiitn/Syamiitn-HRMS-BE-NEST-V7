import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddMissingColumnsToEmployees1696500000004 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const columnsToAdd: TableColumn[] = [
      new TableColumn({ name: 'exitDate', type: 'date', isNullable: true }),
      new TableColumn({ name: 'isCustom', type: 'boolean', default: true }),
      new TableColumn({ name: 'onboardingStatus', type: 'varchar', length: '20', default: `'PENDING'` }),
      new TableColumn({ name: 'legalEntityId', type: 'int' }),
      new TableColumn({ name: 'bussinessUnitId', type: 'int' }),
    ];

    for (const column of columnsToAdd) {
      const exists = await queryRunner.hasColumn('employees', column.name);
      if (!exists) {
        await queryRunner.addColumn('employees', column);
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const columnNames = ['exitDate', 'isCustom', 'onboardingStatus', 'legalEntityId', 'bussinessUnitId'];
    for (const name of columnNames) {
      const exists = await queryRunner.hasColumn('employees', name);
      if (exists) {
        await queryRunner.dropColumn('employees', name);
      }
    }
  }
}
