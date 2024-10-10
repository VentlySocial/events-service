import { DataTypes, Model, Sequelize } from "sequelize";
import sequelize from "../config/db";


export class EventCohost extends Model {
    public id!: number;
    public eventId!: number;
    public userId?: string;
    public organizationId?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

EventCohost.init({
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    eventId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
    },
    userId: {
        type: DataTypes.STRING,
        allowNull: true
    },
    organizationId: {
        type: DataTypes.STRING,
        allowNull: true
    },
}, {
    sequelize,
    tableName: 'event_cohosts',
    timestamps: true
});

export default EventCohost;