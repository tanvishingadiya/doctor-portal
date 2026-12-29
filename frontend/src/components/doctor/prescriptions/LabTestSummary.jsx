import { Link } from "react-router-dom";
import { LAB_RESULT_STYLES } from "./LabOrderCard";
import Pill from "../common/Pill";
import ActionButton from "./ActionButton";
import PanelCard from "../common/PanelCard";


const LabTestSummary = ({ orders, labTestPath, orderPath, getTrackPath }) => {
    return (
        <PanelCard title="Lab Test" titleTo={labTestPath}>
            <div className="flex flex-col gap-3">
                {orders.length === 0 ? (
                    <div className="flex flex-col gap-1 font-poppins text-sm text-black">
                        <span>No Lab orders added yet.</span>
                        <span>Add diagnostic tests to track patient reports</span>
                    </div>
                ) : (
                    orders.slice(0, 4).map((order) => (
                        <Link
                            key={order.id}
                            to={getTrackPath(order.id)}
                            className="flex cursor-pointer items-center justify-between gap-3 rounded-[8px] bg-white px-3 py-2.5 hover:shadow-sm"
                        >
                            <span className="truncate font-poppins text-sm text-black">{order.fileName ?? order.test}</span>
                            <Pill className={`px-2.5 py-1 ${LAB_RESULT_STYLES[order.result]}`}>{order.result}</Pill>
                        </Link>
                    ))
                )}
            </div>

            <div className="mt-6">
                <ActionButton to={orderPath}>+ Order Lab Test</ActionButton>
            </div>
        </PanelCard>
    );
};

export default LabTestSummary;
