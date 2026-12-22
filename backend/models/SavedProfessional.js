const mongoose = require('mongoose');

const savedProfessionalSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    professionalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProfessionalProfile',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

savedProfessionalSchema.index({ customerId: 1, professionalId: 1 }, { unique: true });

module.exports = mongoose.model('SavedProfessional', savedProfessionalSchema);
