
 // ==================== Summary Cards ==================== //
 export const summaryCardsData = [
   {
     id: 1,
     title: "Consultation History",
     value: "12 Records",
     description: "Last visit on 12 Feb 2026",
   },
   {
     id: 2,
     title: "Prescriptions",
     value: "8 Active",
     description: "Last updated 5 days ago",
   },
   {
     id: 3,
     title: "Medical Reports",
     value: "15 Reports",
     description: "Latest uploaded on 10 Mar 2026",
   },
   {
     id: 4,
     title: "Payments",
     value: "₹12,500 Total",
     description: "Last payment on 2 Mar 2026",
   },
 ];

 // ==================== Consultations ==================== //

 // Dummy consultation details displayed in ConsultationCard.
 export const consultationsData = [
   {
     id: 1,
     doctor: "Dr. Priya Sharma",
     specialty: "General Physician",
     date: "12 Mar 2026",
     status: "Completed",
     description: "Routine check-up and follow-up discussion",
     image: "doctor_priya",
   },
   {
     id: 2,
     doctor: "Dr. Priya Sharma",
     specialty: "General Physician",
     date: "12 Mar 2026",
     status: "Completed",
     description: "Routine check-up and follow-up discussion",
     image: "doctor_priya",
   },
   {
     id: 3,
     doctor: "Dr. Priya Sharma",
     specialty: "General Physician",
     date: "12 Mar 2026",
     status: "Completed",
     description: "Routine check-up and follow-up discussion",
     image: "doctor_priya",
   },
   {
     id: 4,
     doctor: "Dr. Priya Sharma",
     specialty: "General Physician",
     date: "12 Mar 2026",
     status: "Completed",
     description: "Routine check-up and follow-up discussion",
     image: "doctor_priya",
   },
 ];

 // ==================== Prescriptions ==================== //

 // Prescription cards and their medicines.
 export const prescriptionCardsData = [
   {
     id: 1,
     doctor: "Dr. Priya Sharma",
     specialty: "General Physician",
     date: "12 Mar 2026",
     status: "Active",
     image: "doctor_priya",
     medicines: [
       {
         name: "Paracetamol",
         dosage: "500mg",
       },
       {
         name: "Amoxicillin",
         dosage: "250mg",
       },
     ],
     extraMedicines: 2,
   },
   {
     id: 2,
     doctor: "Dr. Priya Sharma",
     specialty: "General Physician",
     date: "12 Mar 2026",
     status: "Active",
     image: "doctor_priya",
     medicines: [
       {
         name: "Paracetamol",
         dosage: "500mg",
       },
       {
         name: "Amoxicillin",
         dosage: "250mg",
       },
     ],
     extraMedicines: 2,
   },
   {
     id: 3,
     doctor: "Dr. Priya Sharma",
     specialty: "General Physician",
     date: "12 Mar 2026",
     status: "Expired",
     image: "doctor_priya",
     medicines: [
       {
         name: "Paracetamol",
         dosage: "500mg",
       },
       {
         name: "Amoxicillin",
         dosage: "250mg",
       },
     ],
     extraMedicines: 2,
   },
   {
     id: 4,
     doctor: "Dr. Priya Sharma",
     specialty: "General Physician",
     date: "12 Mar 2026",
     status: "Active",
     image: "doctor_priya",
     medicines: [
       {
         name: "Paracetamol",
         dosage: "500mg",
       },
       {
         name: "Amoxicillin",
         dosage: "250mg",
       },
     ],
     extraMedicines: 2,
   },
 ];

 // Alias used by existing components.
 export const prescriptionsData = prescriptionCardsData;

 // ==================== Lab Orders ==================== //

 // Lab order details and available actions.
 export const labOrderCardsData = [
   {
     id: 1,
     doctor: "Dr. Priya Sharma",
     package: "Blood Test Package",
     testPackage: "Blood Test Package",
     date: "12 Mar 2026",
     status: "Completed",
     image: "doctor_priya",
     lab: "Thyrocare",
     sample: "Home Visit",
     actions: [
       "instructions",
       "details",
       "download",
       "reschedule",
     ],
   },
   {
     id: 2,
     doctor: "Dr. Priya Sharma",
     package: "Blood Test Package",
     testPackage: "Blood Test Package",
     date: "12 Mar 2026",
     status: "Upcoming",
     image: "doctor_priya",
     lab: "Thyrocare",
     sample: "Home Visit",
     actions: [
       "instructions",
       "details",
     ],
   },
   {
     id: 3,
     doctor: "Dr. Priya Sharma",
     package: "Blood Test Package",
     testPackage: "Blood Test Package",
     date: "12 Mar 2026",
     status: "Current",
     image: "doctor_priya",
     lab: "Thyrocare",
     sample: "Home Visit",
     actions: [
       "instructions",
       "details",
       "reschedule",
     ],
   },
   {
     id: 4,
     doctor: "Dr. Priya Sharma",
     package: "Blood Test Package",
     testPackage: "Blood Test Package",
     date: "12 Mar 2026",
     status: "Completed",
     image: "doctor_priya",
     lab: "Thyrocare",
     sample: "Home Visit",
     actions: [
       "instructions",
       "details",
       "download",
       "reschedule",
     ],
   },
 ];

 // Alias used by existing components.
 export const labOrdersData = labOrderCardsData;

 // ==================== Order Tracking ==================== //

 // Steps displayed in the lab order tracking timeline.
 export const orderTrackingStepsData = [
   {
     id: 1,
     title: "Ordered",
     description: "March 15, 2026",
     date: "March 15, 2026",
     completed: true,
   },
   {
     id: 2,
     title: "Sample Scheduled",
     description: "March 16, 2026",
     date: "March 16, 2026",
     completed: true,
   },
   {
     id: 3,
     title: "Sample Collected",
     description: "March 16, 2026",
     date: "March 16, 2026",
     completed: true,
   },
   {
     id: 4,
     title: "Processing",
     description: "In Progress",
     date: "In Progress",
     completed: true,
   },
   {
     id: 5,
     title: "Report Ready",
     description: "Estimated March 18, 2026",
     date: "Estimated March 18, 2026",
     completed: false,
   },
   {
     id: 6,
     title: "Delivered",
     description: "Estimated March 18, 2026",
     date: "Estimated March 18, 2026",
     completed: false,
   },
 ];

 // Alias used by existing components.
 export const orderTrackingData = orderTrackingStepsData;

 // ==================== Medical Reports ==================== //

 // Uploaded medical report details.
 export const medicalReportCardsData = [
   {
     id: 1,
     fileName: "Blood Test Results.pdf",
     filename: "Blood Test Results.pdf",
     fileType: "pdf",
     type: "pdf",
     format: "pdf",
     category: "Lab",
     uploadedOn: "22 Apr 2024",
     provider: "Dr. Meera Shah",
     status: "Normal",
   },
   {
     id: 2,
     fileName: "Chest X-Ray.jpg",
     filename: "Chest X-Ray.jpg",
     fileType: "image",
     type: "image",
     format: "jpg",
     category: "Imaging",
     uploadedOn: "22 Apr 2024",
     provider: "Dr. Meera Shah",
     status: "Review Required",
   },
   {
     id: 3,
     fileName: "Chest X-Ray.jpg",
     filename: "Chest X-Ray.jpg",
     fileType: "image",
     type: "image",
     format: "jpg",
     category: "Imaging",
     uploadedOn: "22 Apr 2024",
     provider: "Dr. Meera Shah",
     status: "Review Required",
   },
   {
     id: 4,
     fileName: "Blood Test Results.pdf",
     filename: "Blood Test Results.pdf",
     fileType: "pdf",
     type: "pdf",
     format: "pdf",
     category: "Lab",
     uploadedOn: "22 Apr 2024",
     provider: "Dr. Meera Shah",
     status: "Normal",
   },
 ];

 // Alias used by existing components.
 export const medicalReportsData = medicalReportCardsData;

 // ==================== Payments ==================== //

 // Payment history displayed in the Payments table.
 export const paymentsData = [
   {
     id: 1,
     date: "12 Mar",
     amount: "₹500",
     method: "UPI",
     invoice: "INV-001",
     status: "Pending",
   },
   {
     id: 2,
     date: "12 Mar",
     amount: "₹500",
     method: "Card",
     invoice: "INV-001",
     status: "Paid",
   },
   {
     id: 3,
     date: "12 Mar",
     amount: "₹500",
     method: "Cash",
     invoice: "INV-001",
     status: "Pending",
   },
   {
     id: 4,
     date: "12 Mar",
     amount: "₹500",
     method: "UPI",
     invoice: "INV-001",
     status: "Pending",
   },
   {
     id: 5,
     date: "12 Mar",
     amount: "₹500",
     method: "UPI",
     invoice: "INV-001",
     status: "Paid",
   },
   {
     id: 6,
     date: "12 Mar",
     amount: "₹500",
     method: "UPI",
     invoice: "INV-001",
     status: "Failed",
   },
   {
     id: 7,
     date: "12 Mar",
     amount: "₹500",
     method: "UPI",
     invoice: "INV-001",
     status: "Pending",
   },
 ];

