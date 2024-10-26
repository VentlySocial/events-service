import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';
import userService from '../services/userService';
import { transformToSimpleUser } from './user';
import { rsvpService } from '../services/rsvpService';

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

export async function transformToSimpleInvitation(invitation: Invitation) {


  const inviter = transformToSimpleUser(await userService.getUser(invitation.inviter_id))


  var invitee = null;
  if (invitation.invitee_id) {
    invitee = transformToSimpleUser(await userService.getUser(invitation.invitee_id))
  }

  const status = invitation.invitee_id ? await rsvpService.hasUserRsvpd(invitation.event_id, invitation.invitee_id) : false

  return {
    event_id: invitation.event_id,
    inviter: inviter,
    invitee: invitee,
    email: invitation.email,
    status: status
  };
}

export default Invitation;
