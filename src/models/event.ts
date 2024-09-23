import { Model, DataTypes, Sequelize } from 'sequelize';
import { Category } from './category';
import { TicketTier } from './ticketTiers';

export class Event extends Model {
  public id!: number;
  public uuid!: string;
  public short_url!: string;
  public user_id!: string;
  public organization_id?: string;
  public name!: string;
  public latitude!: number;
  public longitude!: number;
  public location_label!: string;
  public description?: string;
  public photo_id?: number;
  public photo_blurhash?: string;
  public start!: Date;
  public end?: Date;
  public visibility!: 'public' | 'private';
  public eventInvitationTypeId!: number;
  public language!: string;
  public category_id!: Category;
  
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export function initEventModel(sequelize: Sequelize): void {
  Event.init({
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    uuid: {
      type: DataTypes.STRING,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false
    },
    short_url: {
      type: DataTypes.STRING,
      allowNull: false
    },
    user_id: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    organization_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    name: {
      type: new DataTypes.STRING(128),
      allowNull: false,
      validate: {
        notEmpty: true,
      }
    },
    latitude: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: {
        isFloat: true,
        min: -90,
        max: 90,
      }
    },
    longitude: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: {
        isFloat: true,
        min: -180,
        max: 180,
      }
    },
    description: {
      type: new DataTypes.TEXT,
      allowNull: true,
    },
    photo_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    start: {
      type: DataTypes.DATE,
      allowNull: false,
      validate: {
        isDate: true,
      }
    },
    end: {
      type: DataTypes.DATE,
      allowNull: true,
      validate: {
        isDate: true
      }
    },
    eventInvitationTypeId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    visibility: {
      type: DataTypes.ENUM('public', 'private', 'protected'),
      allowNull: false,
    },
    language: {
      type: new DataTypes.STRING(64),
      allowNull: false,
    },
    category_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
  }, {
    sequelize,
    tableName: 'events',  // Specify the table name as needed
    timestamps: true,     // Enable timestamps (createdAt, updatedAt)
  });
}

export default Event;