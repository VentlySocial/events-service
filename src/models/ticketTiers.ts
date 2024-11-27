import { Model, DataTypes, Sequelize } from 'sequelize';
import { Currency } from './currency';
import sequelize from '../config/db';
import { ticketTierService } from '../services/ticketTierService';
import { convertToCityDateTime } from '../utils/cityTimeZoneConversion';

export class TicketTier extends Model {
  public id!: number;
  public uuid!: string;
  public userId!: string;
  public eventId!: number;
  public ticketLimit?: number;
  public expires?: Date;
  public currencyId!: number;
  public price?: number;
  public label!: string;
  public description!: string;
}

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
  userId: {
    type: DataTypes.STRING(64),
    allowNull: false
  },
  eventId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false
  },
  ticketLimit: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true
  },
  expires: {
    type: DataTypes.DATE,
    allowNull: true
  },
  currencyId: {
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
  tableName: 'ticket_tiers',
  timestamps: true, // Enable createdAt, updatedAt
});

export async function transformTicketTier(ticketTier: TicketTier, cityId: number) {
  return {
    id: ticketTier.uuid,
    price: ticketTier.price,
    label: ticketTier.label,
    description: ticketTier.description,
    ticketLimit: ticketTier.ticketLimit,
    expires: ticketTier.expires ? await convertToCityDateTime(ticketTier.expires, cityId) : undefined,
    currencyId: ticketTier.currencyId,
    remaining: await ticketTierService.getRemainingTicketsForTier(ticketTier.id)
  }
}

export default TicketTier;