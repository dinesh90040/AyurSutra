const path = require('path');
const fs = require('fs');
const Datastore = require('nedb-promises');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const users = Datastore.create({ filename: path.join(dataDir, 'users.db'), autoload: true });
const patients = Datastore.create({ filename: path.join(dataDir, 'patients.db'), autoload: true });
const appointments = Datastore.create({ filename: path.join(dataDir, 'appointments.db'), autoload: true });

// Indexes
users.ensureIndex({ fieldName: 'email', unique: true });
users.ensureIndex({ fieldName: 'id', unique: true });
patients.ensureIndex({ fieldName: 'user_id', unique: true });
appointments.ensureIndex({ fieldName: 'id', unique: true });
appointments.ensureIndex({ fieldName: 'patient_id' });
appointments.ensureIndex({ fieldName: 'date' });

// Data helpers
const insertUser = async (user) => {
  return users.insert(user);
};

const getUserByEmail = async (email) => {
  return users.findOne({ email });
};

const getUserById = async (id) => {
  return users.findOne({ id });
};

const upsertPatient = async (userId, data = {}) => {
  const defaults = {
    user_id: userId,
    dosha_primary: null,
    dosha_secondary: null,
    medical_history: [],
    allergies: [],
    emergency_contact: null,
    wellness_score: { overall: 50, stress: 50, sleep: 50, energy: 50 }
  };
  await patients.update({ user_id: userId }, { $set: { ...defaults, ...data } }, { upsert: true });
  return patients.findOne({ user_id: userId });
};

const getPatientByUserId = async (userId) => {
  return patients.findOne({ user_id: userId });
};

const createAppointment = async (appointment) => {
  return appointments.insert(appointment);
};

const getAppointmentsByPatientId = async (patientId) => {
  const rows = await appointments.find({ patient_id: patientId });
  return rows.sort((a, b) => {
    const aKey = `${a.date} ${a.time}`;
    const bKey = `${b.date} ${b.time}`;
    return aKey.localeCompare(bKey);
  });
};

module.exports = {
  insertUser,
  getUserByEmail,
  getUserById,
  upsertPatient,
  getPatientByUserId,
  createAppointment,
  getAppointmentsByPatientId,
};


