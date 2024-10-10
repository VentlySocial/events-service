import { DataTypes, Model, Sequelize } from 'sequelize';
import sequelize from '../config/db';
import userService from '../services/userService';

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

export async function transformRsvpRequest(rsvpRequest: RsvpRequest) {
    
        const user = await userService.getUser(rsvpRequest.userId);
        return {
            uuid: user.uuid,
            name: user.firstName + ' ' + user.lastName,
            profilePicture: user.profilePhotoId,
            profilePictureBlurhash: user.profilePhotoBlurhash
    }
}

export default RsvpRequest;