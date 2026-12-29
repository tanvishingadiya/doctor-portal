import { Link } from "react-router-dom";
import chevronIcon from "../../../assets/icons/support/pagination_arrow_right_icon.svg";

export const PRESCRIPTIONS_PATH = "/doctor/prescriptions";
export const getWorkspacePath = (patientId) => `${PRESCRIPTIONS_PATH}/${patientId}`;
export const getMedicationsPath = (patientId) => `${getWorkspacePath(patientId)}/medications`;
export const getAddMedicationPath = (patientId) => `${getMedicationsPath(patientId)}/add`;
export const getLabTestPath = (patientId) => `${getWorkspacePath(patientId)}/lab-test`;
export const getOrderLabTestPath = (patientId) => `${getLabTestPath(patientId)}/order`;
export const getTrackOrderPath = (patientId, orderId) => `${getLabTestPath(patientId)}/${orderId}/track`;
export const getViewReportPath = (patientId, orderId) => `${getLabTestPath(patientId)}/${orderId}/report`;

const Breadcrumb = ({ patientId, items: pageItems }) => {
    const items = patientId ? [{ label: "Prescriptions", to: getWorkspacePath(patientId) }, ...pageItems] : pageItems;

    return (
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 font-poppins text-base font-medium text-black">
            {items.map((item, index) => {
                const isLast = index === items.length - 1;

                return (
                    <span key={item.label} className="flex items-center gap-1">
                        {item.to && !isLast ? (
                            <Link to={item.to} className="cursor-pointer transition-colors hover:text-biloxi-blue hover:underline">
                                {item.label}
                            </Link>
                        ) : (
                            <span aria-current={isLast ? "page" : undefined}>{item.label}</span>
                        )}
                        {!isLast && <img src={chevronIcon} alt="" aria-hidden="true" className="h-4 w-4" />}
                    </span>
                );
            })}
        </nav>
    );
};

export default Breadcrumb;
