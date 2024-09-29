import { Model, DataTypes, Sequelize } from 'sequelize';
import { Event } from './event';  // Adjust the path as necessary
import sequelize from '../config/db';

export class RSVP extends Model {
  public user_id!: string;
  public event_id!: number;
  public ticket_tier_id?: number;
  public stripe_transaction_id?: string;
  public createdAt!: Date;
  public updatedAt!: Date;
}

  RSVP.init({
    user_id: {
      type: DataTypes.STRING,
      allowNull: false,
      primaryKey: true
    },
    event_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true
    },
    ticket_tier_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    },
    stripe_transaction_id: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'rsvps',
    timestamps: true, // Enable createdAt, updatedAt
  });

export default RSVP;