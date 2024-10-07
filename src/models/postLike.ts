import { Model, DataTypes, Sequelize } from 'sequelize';
import { Post } from './post';
import sequelize from '../config/db';

export class PostLike extends Model {
  public id!: number;
  public postId!: number;
  public userId!: string;
}

PostLike.init({
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  postId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  sequelize,
  tableName: 'post_likes'
});

export default PostLike;