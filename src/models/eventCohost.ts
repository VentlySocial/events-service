import { DataTypes, Model, Sequelize } from "sequelize";


export class EventCohost extends Model {
  public id!: number;
  public eventId!: number;
  public userId?: string;
  public organizationId?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export function initEventCohostModel(sequelize: Sequelize): void {
  EventCohost.init({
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
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    organizationId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: 'organizations',
        key: 'id',
      },
    },
  }, {
    sequelize,
    tableName: 'event_cohosts',
    timestamps: true,
    indexes: [
      {
        fields: ['eventId'],
      },
    ],
  });
}