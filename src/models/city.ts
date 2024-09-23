import { Model, DataTypes, Sequelize } from 'sequelize';

export class City extends Model {
  public id!: number;
  public uuid!: string;
  public name!: string;
  public geo_bounds!: object;
  public is_active!: boolean;
  public timezone!: number;
  public createdAt!: Date;
  public updatedAt!: Date;
}

export function initCityModel(sequelize: Sequelize): void {
  City.init({
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true
    },
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      unique: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    timezone: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    geo_bounds: {
      type: DataTypes.JSON,
      allowNull: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    sequelize,
    tableName: 'cities'
  });
}

export default City;