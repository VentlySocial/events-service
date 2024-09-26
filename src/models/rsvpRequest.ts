import { DataTypes, Model, Sequelize } from 'sequelize';

export class RsvpRequest extends Model {
  public eventId!: number;
  public userId!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export function initRsvpRequestModel(sequelize: Sequelize): void {
  RsvpRequest.init({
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
    tableName: 'rsvp_requests',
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
