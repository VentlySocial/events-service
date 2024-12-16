import { Model, DataTypes, Sequelize } from 'sequelize';
import sequelize from '../config/db';
import { Polygon } from './polygon';

export class City extends Model {
  public id!: number;
  public uuid!: string;
  public name!: string;
  public geo_bounds!: Polygon;
  public is_active!: boolean;
  public timezone!: number;
  public createdAt!: Date;
  public updatedAt!: Date;
  public headerPhotoId!: string;
  public description!: string;
}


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
    type: new DataTypes.GEOMETRY("POLYGON", 4326),
    allowNull: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  headerPhotoId: {
    type: DataTypes.STRING(64),
    allowNull: true
  },
  description: {
    type: DataTypes.STRING(256),
    allowNull: true
  }
}, {
  sequelize,
  tableName: 'cities',
  indexes: [
    {
      fields: ['geo_bounds'],
      type: 'SPATIAL'
    }
  ]
});

City.sync({alter: true})

export default City;