import BillingSectionCard from "../../../components/patient/billing/BillingSectionCard";
import InsuranceOverview from "../../../components/patient/billing/InsuranceOverview";
import PolicyDocument from "../../../components/patient/billing/PolicyDocument";
import PaymentHistory from "../../../components/patient/billing/PaymentHistory";
import BillingRecords from "../../../components/patient/billing/BillingRecords";
import {
  billingData,
  paymentHistoryData,
  billingRecordsData,
  emptyMessages,
} from "../../../data/patient/billingData";

export default function BillingPage() {
  // Each section shows an empty-state message when its data is empty.
  const noInsurance = billingData.policyNumber === "";
  const noPayments = paymentHistoryData.payments.length === 0;
  const noRecords = billingRecordsData.records.length === 0;

  return (
    <main className="flex w-full min-w-0 cursor-default select-none flex-col gap-[16px] p-[12px] sm:gap-[20px] sm:p-[16px]">
      <BillingSectionCard
        title="Insurance Overview"
        isEmpty={noInsurance}
        emptyText={emptyMessages.insurance}
      >
        <InsuranceOverview />
      </BillingSectionCard>

      {!noInsurance && <PolicyDocument />}

      <BillingSectionCard
        title="Payment History"
        isEmpty={noPayments}
        emptyText={emptyMessages.payments}
      >
        <PaymentHistory />
      </BillingSectionCard>

      <BillingSectionCard
        title="Billing Records"
        isEmpty={noRecords}
        emptyText={emptyMessages.records}
      >
        <BillingRecords />
      </BillingSectionCard>
    </main>
  );
}