// Doctor Slots Data Structure
// This structure is designed to work seamlessly with backend API responses
// Replace this sample data with actual data from your database

export const doctorSlotsData = [
  {
    doctorId: "doc1",
    doctorName: "Dr. Richard James",
    speciality: "Cardiology",
    availability: [
      {
        date: "2024-01-16", // Today
        dayName: "Tuesday",
        slots: [
          { time: "10:00 AM", available: true },
          { time: "10:30 AM", available: true },
          { time: "11:00 AM", available: true },
          { time: "11:30 AM", available: false },
          { time: "02:00 PM", available: true },
          { time: "02:30 PM", available: true },
          { time: "03:00 PM", available: true },
          { time: "03:30 PM", available: true },
          { time: "04:00 PM", available: true },
        ]
      },
      {
        date: "2024-01-17",
        dayName: "Wednesday",
        slots: [
          { time: "10:00 AM", available: true },
          { time: "10:30 AM", available: true },
          { time: "11:00 AM", available: true },
          { time: "11:30 AM", available: true },
          { time: "02:00 PM", available: true },
          { time: "02:30 PM", available: false },
          { time: "03:00 PM", available: true },
          { time: "03:30 PM", available: true },
          { time: "04:00 PM", available: true },
        ]
      },
      {
        date: "2024-01-18",
        dayName: "Thursday",
        slots: [
          { time: "10:00 AM", available: true },
          { time: "10:30 AM", available: true },
          { time: "11:00 AM", available: false },
          { time: "11:30 AM", available: true },
          { time: "02:00 PM", available: true },
          { time: "02:30 PM", available: true },
          { time: "03:00 PM", available: true },
          { time: "03:30 PM", available: true },
          { time: "04:00 PM", available: true },
        ]
      },
      {
        date: "2024-01-19",
        dayName: "Friday",
        slots: [
          { time: "10:00 AM", available: true },
          { time: "10:30 AM", available: true },
          { time: "11:00 AM", available: true },
          { time: "11:30 AM", available: true },
          { time: "02:00 PM", available: true },
          { time: "02:30 PM", available: true },
          { time: "03:00 PM", available: false },
          { time: "03:30 PM", available: true },
          { time: "04:00 PM", available: true },
        ]
      },
      {
        date: "2024-01-20",
        dayName: "Saturday",
        slots: [
          { time: "10:00 AM", available: true },
          { time: "10:30 AM", available: true },
          { time: "11:00 AM", available: true },
          { time: "11:30 AM", available: true },
          { time: "02:00 PM", available: true },
          { time: "02:30 PM", available: true },
          { time: "03:00 PM", available: true },
          { time: "03:30 PM", available: true },
          { time: "04:00 PM", available: true },
        ]
      },
      {
        date: "2024-01-21",
        dayName: "Sunday",
        slots: [
          { time: "10:00 AM", available: true },
          { time: "10:30 AM", available: false },
          { time: "11:00 AM", available: true },
          { time: "11:30 AM", available: true },
          { time: "02:00 PM", available: true },
          { time: "02:30 PM", available: true },
          { time: "03:00 PM", available: true },
          { time: "03:30 PM", available: true },
          { time: "04:00 PM", available: true },
        ]
      },
      {
        date: "2024-01-22",
        dayName: "Monday",
        slots: [
          { time: "10:00 AM", available: true },
          { time: "10:30 AM", available: true },
          { time: "11:00 AM", available: true },
          { time: "11:30 AM", available: true },
          { time: "02:00 PM", available: true },
          { time: "02:30 PM", available: true },
          { time: "03:00 PM", available: true },
          { time: "03:30 PM", available: true },
          { time: "04:00 PM", available: true },
        ]
      }
    ]
  },
  {
    doctorId: "doc2",
    doctorName: "Dr. Sarah Johnson",
    speciality: "Dermatology",
    availability: [
      {
        date: "2024-01-16",
        dayName: "Tuesday",
        slots: [
          { time: "10:00 AM", available: true },
          { time: "10:30 AM", available: true },
          { time: "11:00 AM", available: true },
          { time: "11:30 AM", available: true },
          { time: "02:00 PM", available: true },
          { time: "02:30 PM", available: true },
          { time: "03:00 PM", available: true },
          { time: "03:30 PM", available: true },
          { time: "04:00 PM", available: true },
        ]
      },
      // ... more dates
    ]
  }
]

/*
DATA STRUCTURE EXPLANATION:

Each doctor object contains:
- doctorId: Unique identifier for the doctor (matches backend database ID)
- doctorName: Name of the doctor
- speciality: Medical speciality
- availability: Array of date objects

Each date object contains:
- date: Date in YYYY-MM-DD format
- dayName: Name of the day (Tuesday, Wednesday, etc.)
- slots: Array of time slot objects

Each slot object contains:
- time: Time in 12-hour format with AM/PM
- available: Boolean indicating if the slot is available for booking

BACKEND INTEGRATION TIPS:
1. Replace this data with API call to your backend using axios:
   import axios from 'axios';
   const response = await axios.get(`/api/doctor/${docId}/slots`);
   const slotsData = response.data;

2. Ensure your backend API returns data in this exact structure

3. You can filter by availability status to show only available slots

4. The structure supports adding more fields like:
   - slotId for tracking bookings
   - maxBookings if you want to limit slots
   - price variations per time slot
   - notes or special instructions
*/
