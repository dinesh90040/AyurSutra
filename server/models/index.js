// Export all models from a single file for easy importing
module.exports = {
  User: require("./User"),
  Patient: require("./Patient"),
  Doctor: require("./Doctor"),
  Appointment: require("./Appointment"),
  Therapy: require("./Therapy"),
  DoshaAssessment: require("./DoshaAssessment"),
  WellnessEntry: require("./WellnessEntry"),
  Payment: require("./Payment"),
  Notification: require("./Notification"),
};
