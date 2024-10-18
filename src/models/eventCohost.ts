import { DataTypes, Model, Sequelize } from "sequelize";
import sequelize from "../config/db";
import userService from "../services/userService";
import { transformToSimpleUser } from "./user";
import { organizationService } from "../services/organizationService";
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

export async function transformCohost(cohost: EventCohost) {

    if (cohost.userId) {
        try {
            const user = await userService.getUser(cohost.userId)
            return {
                isUser: true,
                isOrganization: false,
                ...transformToSimpleUser(user)
            }
        } catch (error: any) {
            console.error(error);
            return {
                isUser: false,
                isOrganization: false
            }
        }
    }

    if (cohost.organizationId) {
        try {
            const organization = await organizationService.getOrganization(cohost.organizationId);
            return {
                isUser: false,
                isOrganization: true,
                ...organization
            }
        } catch (error: any) {
            console.error(error);
            return {
                isUser: false,
                isOrganization: false
            }
        }
    }

    return {
        isUser: false,
        isOrganization: false
    }
}

export default EventCohost;