// Model = the JavaScript view of ONE table. Column rules live in the migration;
// the model only tells Sequelize how to read and write the table.
module.exports = (sequelize, DataTypes) => {
  const Answer = sequelize.define(
    'Answer',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      player_id: { type: DataTypes.INTEGER, allowNull: false },
      question_id: { type: DataTypes.INTEGER, allowNull: false },
      choice_id: { type: DataTypes.INTEGER, allowNull: false },
      is_correct: { type: DataTypes.BOOLEAN, allowNull: false },
      answered_at: { type: DataTypes.DATE, allowNull: false }
    },
    {
      tableName: 'answers',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  );

  Answer.prototype.toJson = function toJson() {
    return {
      id: this.id,
      player_id: this.player_id,
      question_id: this.question_id,
      choice_id: this.choice_id,
      is_correct: this.is_correct,
      answered_at: this.answered_at,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  };

  return Answer;
};