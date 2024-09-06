import { Model, DataTypes, Sequelize } from 'sequelize';

export class Currency extends Model {
  public id!: number;
  public name!: string;
  public code!: string;
  public symbol!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
}

export function initCurrencyModel(sequelize: Sequelize): void {
  Currency.init({
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    symbol: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'currencies'
  });
}

export default Currency;
