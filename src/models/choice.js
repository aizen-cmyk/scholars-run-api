// Model = the JavaScript view of ONE table. Column rules live in the migration;
// the model only tells Sequelize how to read and write the table.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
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
