import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

class StripeAccount extends Model {
    public id!: number;
    public userId?: string;
    public organizationId?: string;
    public stripeAccountId!: string;
}

StripeAccount.init({
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    organizationId: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    stripeAccountId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    sequelize,
    tableName: 'stripe_accounts',
    timestamps: true,
});


export default StripeAccount;
