const sequelize = require('../config/database');
const User = require('./User');
const AttendanceRecord = require('./AttendanceRecord');
const LeaveType = require('./LeaveType');
const LeaveRequest = require('./LeaveRequest');

User.hasMany(AttendanceRecord, { foreignKey: 'user_id' });
AttendanceRecord.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(LeaveRequest, { foreignKey: 'user_id' });
LeaveRequest.belongsTo(User, { foreignKey: 'user_id', as: 'requester' });
LeaveRequest.belongsTo(User, { foreignKey: 'actioned_by', as: 'actionedBy' });

LeaveType.hasMany(LeaveRequest, { foreignKey: 'leave_type_id' });
LeaveRequest.belongsTo(LeaveType, { foreignKey: 'leave_type_id' });

module.exports = { sequelize, User, AttendanceRecord, LeaveType, LeaveRequest };