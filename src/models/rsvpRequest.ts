import { DataTypes, Model, Sequelize } from 'sequelize';
import sequelize from '../config/db';

export class RsvpRequest extends Model {
    public eventId!: number;
    public userId!: string;
}

RsvpRequest.init({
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
    tableName: 'rsvp_requests',
    timestamps: true
});

export default RsvpRequest;