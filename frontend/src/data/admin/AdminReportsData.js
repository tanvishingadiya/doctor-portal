const adminReportsData = {
    platformUsage: {
        days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        activeUsers: [26, 7, 63, 97, 70, 65, 4],
        emergencyVisits: [19, 73, 65, 50, 7, 65, 49],
    },
    appointmentCompletion: {
        totalAppointments: 1345,
        completed: 80,
        cancelled: 20,
        technicalReasons: 15,
        patientCancelled: 5,
    },
    performance: {
        totalRevenue: "₹4,82,000",
        last7Days: "₹5,400",
        last30Days: "₹52,400",
        emergencyPatients: "₹25,400",
    },
    overview: {
        totalActiveProviders: 892,
        avgConsultationsPerProvider: "12/week",
        topProvider: "Dr. Arjun Shah",
        returningPatients: "68%",
        avgSessionsPerPatient: "3.2",
        avgConsultationDuration: "15 mins",
    },
};

export default adminReportsData;
