/* Lab orders tab */
import { useEffect, useState } from "react";
import viewIcon from "../../../../assets/icons/patient/view_icon.svg";

import OrderCard from "./OrderCard";
import { getLabStatusColor } from "../../../../utils/patient/appointmentDetails";
import {
  formatDisplayDate,
  getLabOrders,
} from "../../../../services/patient/appointmentservice";

const LabOrdersTab = ({ appointmentId }) => {
  const [labOrders, setLabOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const rows = await getLabOrders(appointmentId);
        if (active) setLabOrders(rows);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (appointmentId) load();
    return () => {
      active = false;
    };
  }, [appointmentId]);

  return (
    <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
      <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-noble-black">
        Lab Orders
      </h3>

      {loading && (
        <div className="flex items-center justify-center rounded-[10px] border border-lilac-murmur bg-white px-4 py-4">
          <p className="text-center font-poppins text-[16px] font-normal leading-6 text-dim-grey">
            Loading lab orders...
          </p>
        </div>
      )}

      {!loading && labOrders.length === 0 && (
        <div className="flex items-center justify-center rounded-[10px] border border-lilac-murmur bg-white px-4 py-4">
          <p className="text-center font-poppins text-[16px] font-normal leading-6 text-dim-grey">
            No Lab Orders Available
          </p>
        </div>
      )}

      {!loading && labOrders.length > 0 && (
        <div className="flex min-w-0 flex-col gap-[14px]">
          {labOrders.map((order) => (
            <OrderCard
              key={order.lab_order_id}
              title={order.test_name}
              titleClass="text-vivid-purple"
              details={[
                `Ordered by: ${order.ordered_by}`,
                `Date: ${formatDisplayDate(order.order_date)}`,
                `Lab Partner: ${order.lab_partner}`,
              ]}
              footer={order.status}
              footerClass={getLabStatusColor(order.status)}
            >
              <button
                type="button"
                className="inline-flex items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[14px] leading-[17px] text-royal-blue hover:opacity-70"
              >
                <img src={viewIcon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
                View Full Prescription
              </button>

              <button
                type="button"
                className="inline-flex items-center whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[14px] leading-[17px] text-cool-gray hover:opacity-70"
              >
                Track Status
              </button>
            </OrderCard>
          ))}
        </div>
      )}
    </section>
  );
};

export default LabOrdersTab;
