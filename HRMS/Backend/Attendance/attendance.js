import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        required: true
    },
    date: {
        type: String,
        required: true
    },
    checkIn: Date,
    checkOut: Date,
    workingHours: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ["Present", "Absent"],
        default: "Present"
    }
}, { timestamps: true });

attendanceSchema.index(
    { employee: 1, date: 1 },
    { unique: true }
);

const Attendance = mongoose.model(
    "Attendance", attendanceSchema
);

export default Attendance;