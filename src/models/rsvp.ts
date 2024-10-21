import { Model, DataTypes, Sequelize } from 'sequelize';
import { Event } from './event';  // Adjust the path as necessary
import sequelize from '../config/db';

export enum RSVPStatus {
  GOING = 0,
  NOT_GOING = 1
}

export class RSVP extends Model {
  public userId!: string;
  public eventId!: number;
  public ticketTierId?: number;
  public stripeTransactionId?: string;
  public status!: RSVPStatus;
}

RSVP.init({
  userId: {
    type: DataTypes.STRING,
    allowNull: false,
    primaryKey: true
  },
  eventId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    primaryKey: true
  },
  ticketTierId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true
  },
  stripeTransactionId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false
  }
}, {
  sequelize,
  modelName: 'RSVP',
  tableName: 'rsvps',
  timestamps: true, // Enable createdAt, updatedAt
});



export default RSVP;