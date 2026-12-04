// Model = the JavaScript view of ONE table. Column rules live in the migration;
// the model only tells Sequelize how to read and write the table.
module.exports = (sequelize, DataTypes) => {
  const Choice = sequelize.define(
    'Choice',
    {
      choice_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      question_id: { type: DataTypes.INTEGER, allowNull: false },
      choice_text: { type: DataTypes.STRING(255), allowNull: false },
      choice_order: { type: DataTypes.INTEGER, allowNull: false },
      is_correct: { type: DataTypes.BOOLEAN, allowNull: false }
    },
    {
      tableName: 'question_choices',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  );

  Choice.prototype.toJson = function toJson() {
    return {
      choice_id: this.choice_id,
      question_id: this.question_id,
      choice_text: this.choice_text,
      choice_order: this.choice_order,
      is_correct: this.is_correct,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  };

  return Choice;
};
