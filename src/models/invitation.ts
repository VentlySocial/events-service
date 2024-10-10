import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

export class Invitation extends Model {
  public id!: number;
  public event_id!: number;
  public inviter_id!: string;
  public invitee_id?: string;
  public email?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Invitation.init({
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  event_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
  },
  inviter_id: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  invitee_id: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  }
}, {
  sequelize,
  tableName: 'invitations',
  timestamps: true,
});

export default Invitation;
