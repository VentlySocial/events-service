import { Model, DataTypes, Sequelize } from 'sequelize';
import { Currency } from './currency';

export class TicketTier extends Model {
  public id!: number;
  public uuid!: string;
  public user_id!: number;
  public event_id!: number;
  public ticket_limit?: number;
  public expires?: Date;
  public currency_id!: Currency;
  public price?: number;
  public label!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
}

export function initPriceModel(sequelize: Sequelize): void {
  TicketTier.init({
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true
    },
    uuid: {
      type: DataTypes.UUID,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
      unique: true
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    currency_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    price: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    label: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'rsvps',
    timestamps: true, // Enable createdAt, updatedAt
  });
}

export default Price;