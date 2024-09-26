import { DataTypes, Model, Sequelize } from "sequelize";

export class EventCohostInvite extends Model {
  public id!: number;
  public eventId!: number;
  public userId!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export function initEventCohostInviteModel(sequelize: Sequelize): void {
  EventCohostInvite.init({
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    eventId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'events',
        key: 'id',
      },
    },
    userId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  }, {
    sequelize,
    tableName: 'event_cohost_invites',
    timestamps: true,
    indexes: [
      {
        fields: ['eventId'],
      },
      {
        fields: ['userId'],
      },
    ],
  });
}
