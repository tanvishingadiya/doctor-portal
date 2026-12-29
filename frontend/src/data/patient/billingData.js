// Insurance Overview dummy data
// All headings and labels are fixed, so they are written inside InsuranceOverview.jsx
export const billingData = {
  status: "Active",
  provider: "MediCare Health",
  policyNumber: "1234-5678-910",
  policyHolder: "John Doe",
  coverageType: "Family",
  validFrom: "Jan 01, 2022",
  validUntil: "Dec 31, 2022",
};

// Policy Document dummy data
export const policyDocumentData = {
    filename: "Health_policy.pdf",
    uploadOn: "22 Apr 2024",
    provider: "Dr. Meera Shah",
};


// Payment History dummy data
export const paymentHistoryData = {
  payments: [
    {
      id: 1,
      date: "Mar 20, 2022",
      service: "Doctor Consultation",
      doctor: "Dr. Smith",
      amount: "₹500",
      method: "Credit Card",
      status: "Success",
      category: "Consultations",
    },
    {
      id: 2,
      date: "Mar 15, 2022",
      service: "Follow-up Visit",
      doctor: "Dr. Patel",
      amount: "₹300",
      method: "UPI",
      status: "Success",
      category: "Consultations",
    },
    {
      id: 3,
      date: "Mar 05, 2022",
      service: "Lab Tests",
      doctor: "", 
      amount: "₹300",
      method: "Net Banking",
      status: "Success",
      category: "Consultations", 
    },
  ],
};

// Billing Records dummy data
export const billingRecordsData = {
  records: [
    {
      id: 1,
      invoiceNo: "INV-1023", 
      service: "Consultation",
      billingDate: "10 Mar 2022",
      amount: "₹1000",
      insurance: "Yes", 
      finalAmount: "₹300", 
    },
    {
      id: 2,
      invoiceNo: "INV-1024",
      service: "Lab Tests",
      billingDate: "10 Mar 2022",
      amount: "₹800",
      insurance: "No",
      finalAmount: "₹800",
    },
    {
      id: 3,
      invoiceNo: "INV-1025",
      service: "Physiotherapy",
      billingDate: "10 Mar 2022",
      amount: "₹1200",
      insurance: "Yes",
      finalAmount: "₹400",
    },
  ],
};

// Invoice Details dummy data
export const invoiceDetailsData = {
  patientName: "Aarav Patel",
  invoiceNo: "INV-1023",
  date: "10 Mar 2022",
  status: "Success",
  consultationFee: "₹1000",
  additionalCharges: "₹100",
  insuranceApplied: "Yes",
  coveredAmount: "₹1000",
  remainingAmount: "₹300",
};

// Empty Messages dummy data
export const emptyMessages = {
  insurance: "No insurance added yet. Add your insurance to get coverage benefits.",
  payments: "No payment history available.",
  records: "No invoices found.",
};

export const insuranceData ={};