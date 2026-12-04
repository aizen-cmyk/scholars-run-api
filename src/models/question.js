// Model = the JavaScript view of ONE table. Column rules live in the migration;
// the model only tells Sequelize how to read and write the table.
module.exports = (sequelize, DataTypes) => {
  const Question = sequelize.define(
    'Question',
    {
      question_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      level_id: { type: DataTypes.INTEGER, allowNull: true },
      prompt: { type: DataTypes.TEXT, allowNull: false, field: 'question_text' },
      explanation: { type: DataTypes.TEXT, allowNull: true },
      position: { type: DataTypes.INTEGER, allowNull: true },
      time_limit: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 20 },
      base_points: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1000 }
    },
    {
      tableName: 'questions',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  );

  Question.prototype.toJson = function toJson() {
    return {
      question_id: this.question_id,
      level_id: this.level_id,
      prompt: this.prompt,
      explanation: this.explanation,
      position: this.position,
      time_limit: this.time_limit,
      base_points: this.base_points,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  };

  return Question;
};
