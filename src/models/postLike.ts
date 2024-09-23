import { Model, DataTypes, Sequelize } from 'sequelize';
import { Post } from './post';

export class PostLike extends Model {
  public id!: number;
  public postId!: number;
  public userId!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
}

export function initPostLikeModel(sequelize: Sequelize): void {
  PostLike.init({
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    postId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: Post,
        key: 'id'
      }
    },
    userId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    }
  }, {
    sequelize,
    tableName: 'post_likes',
    indexes: [
      {
        unique: true,
        fields: ['postId', 'userId']
      },
      {
        fields: ['userId']
      }
    ]
  });

  // Define association
  PostLike.belongsTo(Post, { foreignKey: 'postId' });
  Post.hasMany(PostLike, { foreignKey: 'postId' });
}

export default PostLike;