import { Model, DataTypes, Sequelize } from 'sequelize';

export class Category extends Model {
  public id!: number;
  public label!: string;
  public emoji!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export function initCategoryModel(sequelize: Sequelize): void {
  Category.init({
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    label: {
      type: new DataTypes.STRING(128),
      allowNull: false,
      validate: {
        notEmpty: true,
      }
    },
    emoji: {
      type: new DataTypes.STRING(8),
      allowNull: false,
      validate: {
        notEmpty: true,
      }
    },
  }, {
    sequelize,
    tableName: 'categories',  // Specify the table name as needed
    timestamps: true,         // Enable timestamps (createdAt, updatedAt)
  });
}

export default Category;
