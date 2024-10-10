import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";

export class EventCohostInvite extends Model {
  public id!: number;
  public eventId!: number;
  public userId!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

  EventCohostInvite.init({
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    eventId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    userId: {
      type: DataTypes.STRING,
      allowNull: false
    },
  }, {
    sequelize,
    tableName: 'event_cohost_invites',
    timestamps: true
  });

export default EventCohostInvite;
